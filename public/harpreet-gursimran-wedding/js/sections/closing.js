/* ClosingSection — the last scene: the Gurudwara at sunset. The blessing is
   written into its sky, the couple's monogram, the date and the share actions
   rest over the water, and a quiet credit line ends the scroll. */
import { GoldKhanda, Monogram, Button, Icon, PetalShower } from '../decor.js';
import { esc, day, month, year, shareInvite, copyText, toast, couple } from '../util.js';

/* the family's own words for the last slide (groom side, 2 Dec 2026), word for word; the two little ones' names are set
   apart in gold small capitals, a small star beside the giggles and a paw beside the paws */
const STAR = '<svg class="msg-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.6 6.3 6.8.5-5.2 4.4 1.6 6.6L12 16.8l-5.8 3.5 1.6-6.6-5.2-4.4 6.8-.5z" fill="currentColor"/></svg>';
const PAW = '<svg class="msg-ico" viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><ellipse cx="12" cy="16" rx="5" ry="4.2"/><ellipse cx="5.6" cy="10.6" rx="2.1" ry="2.7"/><ellipse cx="9.4" cy="6.6" rx="2.1" ry="2.8"/><ellipse cx="14.6" cy="6.6" rx="2.1" ry="2.8"/><ellipse cx="18.4" cy="10.6" rx="2.1" ry="2.7"/></g></svg>';
const Message = (c) => {
  let html = esc(c.message);
  (c.messageNames || []).forEach((n, i) => { html = html.replace(esc(n), `<b class="msg-name">${i ? PAW : STAR}${esc(n)}</b>`); });
  return `<div class="closing-message" data-reveal><span class="msg-heart" aria-hidden="true">♥</span><p>${html}</p></div>`;
};

export const ClosingSection = (cfg) => `
<section class="closing" id="closing" aria-labelledby="closing-h">
  <img class="closing-bg" src="assets/finale-bg.webp" alt="" loading="lazy" decoding="async" data-parallax="-0.03">
  ${PetalShower(6)}
  <div class="closing-sky">
    <div data-reveal>${GoldKhanda('closing-khanda')}</div>
    <h2 id="closing-h" data-reveal>${cfg.closing.title.map(esc).join('<br>')}</h2>
    ${cfg.closing.lines.length ? `<div class="closing-lines" data-reveal>${cfg.closing.lines.map((l) => `<p>${esc(l)}</p>`).join('')}</div>` : ''}
    ${cfg.closing.message ? Message(cfg.closing) : ''}
    ${cfg.closing.signoff ? `<p class="closing-signoff" data-reveal>${esc(cfg.closing.signoff)}</p>` : ''}
  </div>
  <div class="closing-water">
    <div data-reveal>${Monogram(...couple(cfg, true))}</div>
    <p class="closing-names" data-reveal>${couple(cfg, true).map(esc).join(' <i>&amp;</i> ')}</p>
    <p class="closing-date" data-reveal>${day(cfg.weddingDate)} · ${month(cfg.weddingDate)} · ${year(cfg.weddingDate)}</p>
    ${cfg.closing.farewell ? `<p class="closing-farewell" data-reveal>${esc(cfg.closing.farewell)}</p>` : ''}
    ${cfg.closing.hashtag ? `<p class="closing-hashtag" data-reveal>${esc(cfg.closing.hashtag)}</p>` : ''}
    <div class="closing-share" data-reveal>
      ${Button({ label: 'Share', icon: 'send', cls: 'btn-primary js-share' })}
      ${Button({ label: 'WhatsApp', icon: 'whatsapp', cls: 'btn-light', id: 'share-wa' })}
      ${Button({ label: 'Copy Link', icon: 'copy', cls: 'btn-light', id: 'share-copy' })}
    </div>
    <p class="closing-credit"><a href="https://invitivals.com/?utm_source=invitation&amp;utm_medium=footer&amp;utm_campaign=${encodeURIComponent(location.pathname.split('/')[1] || 'invitation')}" target="_blank" rel="noopener">${esc(cfg.closing.credit)}</a></p>
  </div>
</section>`;

export function initClosing(cfg) {
  const url = location.origin + location.pathname;
  document.getElementById('share-wa')?.addEventListener('click', () =>
    window.open(`https://wa.me/?text=${encodeURIComponent(`${cfg.shareText}\n${url}`)}`, '_blank', 'noopener'));
  document.getElementById('share-copy')?.addEventListener('click', async () =>
    toast((await copyText(url)) ? 'Link copied — share it with your loved ones' : 'Could not copy — long-press the address bar'));
}
