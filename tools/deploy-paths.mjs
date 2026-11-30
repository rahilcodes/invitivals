/* Upload chosen files or folders of dist/ to the server, nothing else.
 *
 *   node tools/deploy-paths.mjs <path> [<path> ...]      paths under dist/, files or folders
 *   e.g. node tools/deploy-paths.mjs showcase/palace-garden showcase/previews invitations _astro index.html sitemap.xml
 *
 * For a site change that does not need the hour-long full build and upload: build the pages,
 * put them in dist/, then send only what changed. Same .env.deploy as tools/deploy.mjs.
 * Every named file is sent; nothing is deleted, so an address that was live stays live.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ssh2 from 'ssh2';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const paths = process.argv.slice(2).map((p) => p.split('\\').join('/').replace(/^\/+|\/+$/g, ''));
if (!paths.length || paths.some((p) => !fs.existsSync(path.join(DIST, p)))) {
  console.error('usage: node tools/deploy-paths.mjs <file or folder under dist/> ...');
  process.exit(1);
}
for (const line of fs.readFileSync(path.join(ROOT, '.env.deploy'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
  if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
}
const { DEPLOY_HOST, DEPLOY_PORT = '22', DEPLOY_USER, DEPLOY_DIR, DEPLOY_KEY, DEPLOY_PASSWORD } = process.env;
const privateKey = DEPLOY_KEY && fs.existsSync(DEPLOY_KEY) ? fs.readFileSync(DEPLOY_KEY, 'utf8') : undefined;

const conn = new ssh2.Client();
conn.on('ready', () => conn.sftp(async (err, sftp) => {
  if (err) throw err;
  const stat = (p) => new Promise((r) => sftp.stat(p, (e, s) => r(e ? null : s)));
  const mkdir = (p) => new Promise((r) => sftp.mkdir(p, { mode: 0o755 }, () => r()));
  const put = (l, p) => new Promise((ok, no) => sftp.fastPut(l, p, { mode: 0o644 }, (e) => (e ? no(e) : ok())));
  const ensureDir = async (remoteDir) => {
    if (await stat(remoteDir)) return;
    await ensureDir(path.posix.dirname(remoteDir));
    await mkdir(remoteDir);
  };
  let sent = 0;
  const upload = async (local, remote) => {
    if (fs.statSync(local).isDirectory()) {
      await ensureDir(remote);
      for (const item of fs.readdirSync(local)) await upload(path.join(local, item), `${remote}/${item}`);
    } else {
      await ensureDir(path.posix.dirname(remote));
      await put(local, remote);
      sent++;
      console.log('uploaded', remote.slice(DEPLOY_DIR.length));
    }
  };
  try {
    for (const p of paths) await upload(path.join(DIST, p), `${DEPLOY_DIR}/${p}`);
    console.log(`\n${sent} files uploaded`);
  } catch (e) { console.error('Upload failed:', e.message); process.exitCode = 1; }
  conn.end();
})).on('error', (e) => { console.error('Connection error:', e.message); process.exit(1); })
  .connect({ host: DEPLOY_HOST, port: Number(DEPLOY_PORT), username: DEPLOY_USER, privateKey, password: privateKey ? undefined : DEPLOY_PASSWORD, readyTimeout: 30000 });
