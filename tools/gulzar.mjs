/* Gulzar — The Palace Garden: check a copy's invitation-config.js and write its link-preview metadata.
 *
 *   node tools/gulzar.mjs <folder under public/> [--url https://invitivals.com/<folder>/] [--image <absolute or folder-relative image>]
 *   e.g. node tools/gulzar.mjs showcase/gulzar --url https://invitivals.com/showcase/gulzar/ --image https://invitivals.com/showcase/previews/gulzar.jpg
 *        node tools/gulzar.mjs ayaan-inaya-wedding --url https://invitivals.com/ayaan-inaya-wedding/
 *
 * Without --url it only validates the configuration. With --url it rewrites, in the folder's index.html,
 * the <title>, description, og:title, og:description, og:url, og:image (+ its width/height when the
 * image is a local file) and twitter:card, and writes celebrations.ics (every event in one file), so WhatsApp shows the right card for that address. The
 * page's scripts later set the title and description again from the same config at runtime; this
 * writes what crawlers see before any script runs. A new couple: copy public/showcase/gulzar to their
 * own folder, edit only invitation-config.js (keep invitationId stable once shared), run this tool,
 * then deploy the folder. Ported from the pack's scripts/prepare-client.mjs (invites/src/gulzar/pack).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const folder = (args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1]?.startsWith('--') !== true) || '').replace(/^\/+|\/+$/g, '');
const readArg = (key) => { const index = args.indexOf(key); return index < 0 ? undefined : args[index + 1]; };
if (!folder) { console.error('usage: node tools/gulzar.mjs <folder under public/> [--url <https url>] [--image <image>]'); process.exit(1); }
const home = path.join(ROOT, 'public', folder);

const context = { window: {} };
vm.runInNewContext(await fs.readFile(path.join(home, 'invitation-config.js'), 'utf8'), context, { timeout: 1000 });
const config = context.window.INVITATION_CONFIG;
const issues = [];
const validDate = (value) => typeof value === 'string' && Number.isFinite(new Date(value).valueOf());
const isWebUrl = (value) => { try { return ['https:', 'http:'].includes(new URL(value).protocol); } catch { return false; } };
if (!config || typeof config !== 'object') throw new Error('invitation-config.js must define window.INVITATION_CONFIG.');
if (!String(config.invitationId || '').trim()) issues.push('Set a unique invitationId for this couple.');
for (const name of ['first', 'second']) if (!String(config.couple?.[name] || '').trim()) issues.push(`couple.${name} is required.`);
if (!validDate(config.weddingDate)) issues.push('weddingDate must be a valid timestamp.');
try { new Intl.DateTimeFormat(config.locale || 'en-IN', { timeZone: config.timeZone }).format(new Date()); } catch { issues.push('locale or timeZone is invalid.'); }
if (!Array.isArray(config.events) || !config.events.length) issues.push('At least one event is required.');
const ids = new Set();
for (const event of config.events || []) {
  if (!event.id || ids.has(event.id)) issues.push('Each event needs a unique ID.');
  ids.add(event.id);
  if (!validDate(event.start) || !validDate(event.end) || new Date(event.end) <= new Date(event.start)) issues.push(`${event.id}: use valid start/end timestamps with end after start.`);
  if (!event.title) issues.push(`${event.id}: event title is required.`);
  if (!/^[a-z0-9-]+$/i.test(event.artwork || '')) issues.push(`${event.id}: artwork should be an asset filename stem.`);
  else {
    try { await fs.access(path.join(home, 'assets/webp', event.artwork + '.webp')); }
    catch { issues.push(`${event.id}: matching artwork file was not found.`); }
  }
  if (event.venue?.mapUrl && !isWebUrl(event.venue.mapUrl)) issues.push(`${event.id}: mapUrl must use HTTP or HTTPS.`);
}
// the deadline and guest limit are optional: the two-field WhatsApp RSVP (Noor Basha & Noor e Ayen) has neither
if (config.rsvp?.deadline && (!/^\d{4}-\d{2}-\d{2}$/.test(config.rsvp.deadline) || !validDate(config.rsvp.deadline + 'T12:00:00Z'))) issues.push('rsvp.deadline must be a valid YYYY-MM-DD date.');
if (config.rsvp?.maxGuests !== undefined && (!Number.isInteger(config.rsvp.maxGuests) || config.rsvp.maxGuests < 1 || config.rsvp.maxGuests > 30)) issues.push('rsvp.maxGuests must be a whole number from 1 to 30.');
if (config.venue?.mapUrl && !isWebUrl(config.venue.mapUrl)) issues.push('venue.mapUrl must use HTTP or HTTPS.');
if (config.rsvp?.whatsappNumber && !/^\d{8,15}$/.test(String(config.rsvp.whatsappNumber))) issues.push('rsvp.whatsappNumber must be digits only, with the country code and no +.');
if (issues.length) { console.error(issues.map((issue) => '- ' + issue).join('\n')); process.exit(1); }

const finalUrl = readArg('--url');
if (!finalUrl) {
  console.log(`Configuration valid: ${config.events.length} celebrations. Add --url https://invitivals.com/${folder}/ to write the link-preview metadata.`);
  process.exit(0);
}
const site = new URL(finalUrl);
if (site.protocol !== 'https:') throw new Error('Use the final HTTPS invitation URL.');
site.search = ''; site.hash = '';
if (!site.pathname.endsWith('/')) site.pathname += '/';
const names = `${config.couple.first} & ${config.couple.second}`;
const date = new Intl.DateTimeFormat(config.locale || 'en-IN', { timeZone: config.timeZone, day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(config.weddingDate));
const escape = (value) => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const venueLine = [config.venue?.name, config.venue?.city].filter(Boolean).join(', ');
const description = `You are cordially invited to the Nikah ceremonies of ${names} · ${config.weddingDateLabel || date}${venueLine ? ', ' + venueLine : ''}.`;

// the picture WhatsApp shows: an absolute address, or a file in the folder (default: the venue painting)
const imageArg = readArg('--image') || 'assets/webp/venue-palace.webp';
let image = imageArg, size = null;
if (!isWebUrl(imageArg)) {
  image = new URL(imageArg, site).href;
  try { const m = await sharp(path.join(home, imageArg)).metadata(); size = [m.width, m.height]; } catch {}
} else {
  const local = new URL(imageArg).pathname.replace(/^\/+/, '');
  try { const m = await sharp(path.join(ROOT, 'public', local)).metadata(); size = [m.width, m.height]; } catch {}
}

const file = path.join(home, 'index.html');
let html = await fs.readFile(file, 'utf8');
html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>Nikah of ${escape(names)}</title>`);
const fields = [
  ['name', 'description', description],
  ['property', 'og:title', 'Nikah of ' + names],
  ['property', 'og:description', description],
  ['property', 'og:type', 'website'],
  ['property', 'og:url', site.href],
  ['property', 'og:image', image],
  ['property', 'og:image:alt', `Nikah of ${names} — an illustrated palace garden invitation`],
  ...(size ? [['property', 'og:image:width', String(size[0])], ['property', 'og:image:height', String(size[1])]] : []),
  ['name', 'twitter:card', 'summary_large_image'],
];
// every tag is taken out wherever it was and written again as one block before <title>
for (const [kind, name, value] of fields) {
  const tag = `<meta ${kind}="${name}" content="${escape(value)}">`;
  html = html.replace(new RegExp(`[ \\t]*<meta\\s+${kind}="${name}"[^>]*>\\r?\\n?`, 'gi'), '');
  html = html.replace(/[ \t]*<title>/i, `  ${tag}\n  <title>`);
}
await fs.writeFile(file, html);

// celebrations.ics — every celebration in one calendar file, served as a real file (the page's "Add every
// celebration" link): in-app browsers such as WhatsApp's refuse script-made downloads, a plain link works.
const utilsContext = { TextEncoder, URL };
vm.runInNewContext(await fs.readFile(path.join(home, 'template-utils.js'), 'utf8'), utilsContext, { timeout: 1000 });
const utils = utilsContext.InvitationUtils;
const created = new Date();
const parts = config.events.map((event) => utils.calendar(event, config, created));
const CRLF = String.fromCharCode(13, 10);
const head = parts[0].slice(0, parts[0].indexOf('BEGIN:VEVENT' + CRLF));
const body = parts.map((part) => part.slice(part.indexOf('BEGIN:VEVENT' + CRLF), part.indexOf('END:VEVENT' + CRLF) + ('END:VEVENT' + CRLF).length)).join('');
await fs.writeFile(path.join(home, 'celebrations.ics'), head + body + 'END:VCALENDAR' + CRLF);
console.log(`Configuration valid. Link-preview metadata written for ${site.href} (image ${image}${size ? ` ${size.join('×')}` : ''}).`);
