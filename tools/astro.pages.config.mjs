/* Pages-only build of the studio site — the same site, without copying the whole of public/.
 *
 *   npx astro build --config tools/astro.pages.config.mjs
 *
 * A full "astro build" copies every invitation in public/ (an hour); this writes only the
 * studio pages, their _astro/ bundles, the sitemap and robots.txt to PAGES_OUT (default
 * dist-pages/, ignored by git). Copy them into dist/ and send them with tools/deploy-paths.mjs.
 */
import base from '../astro.config.mjs';
import fs from 'node:fs';
import path from 'node:path';

const empty = path.resolve('dist-pages/.empty-public');
fs.mkdirSync(empty, { recursive: true });

export default { ...base, publicDir: empty, outDir: path.resolve(process.env.PAGES_OUT || 'dist-pages/site') };
