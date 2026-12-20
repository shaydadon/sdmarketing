// Shared by the video styles.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Seconds a text stays on screen: time to notice it, then an unhurried reading pace. */
const read = (...texts) => Math.max(1.5, 0.9 + texts.join(' ').split(/\s+/).filter(Boolean).length * 0.36);

/** Timing attributes: at(in, out, effect, duration). */
const at = (a, b, fx = 'fade', d) => `data-in="${a.toFixed(3)}"${b == null ? '' : ` data-out="${b.toFixed(3)}"`} data-fx="${fx}"${d ? ` data-d="${d}"` : ''}`;

/** An opening line by line: the first line is there at once, the rest follow. */
const lines = (text) => text.split('\n').map((l, k) => `<span class="ol" data-read data-keep ${at(k * 1.1, null, k ? 'up' : 'cut')}>${esc(l)}</span>`).join('');

const logo = () => '<span class="logo" dir="ltr"><svg viewBox="0 0 24 24"><rect x="3" y="13" width="4" height="8" rx="1"/><rect x="10" y="8" width="4" height="13" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/></svg><span><b>SD</b>marketing</span></span>';
const LOGO_CSS = '.bend,.bhook{background:#0A0A0A!important;color:#fff!important}.bend .u{color:#D9A57A!important}.bend .logo svg{fill:#C8864F}.btag{position:absolute;top:104px;inset-inline-start:72px;z-index:40;background:#0A0A0A;color:#F5F4F0;padding:14px 28px;border-radius:99px;display:flex}.btag .logo{font-size:34px;gap:12px}.btag .logo svg{width:34px;height:34px;fill:#C8864F}.mo{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:-1}.mo>*{position:absolute;display:block}.bl{border-radius:50%}.pt{border-radius:50%;opacity:.5}.rg{fill:none;opacity:.55}:has(>.mo){isolation:isolate}.wp{position:absolute;inset:0;z-index:60;visibility:hidden}.ol{display:block}.logo{display:inline-flex;align-items:center;align-self:flex-start;gap:16px;font:500 46px Heebo,sans-serif;letter-spacing:-.02em}.logo b{font-weight:900}.logo svg{width:46px;height:46px;fill:currentColor}';

/** The site's colours. Every video opens with the brand tag and ends on the same dark screen. */
const BRAND = ['#C8864F', '#D9A57A', '#3A2A1E'];
const tag = (a, b) => `<div class="btag" ${at(a, b, 'cut')}>${logo()}</div>`;

/** Deterministic random numbers, so a video looks the same every time it is made. */
const rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

/** A moving background: soft colour blobs, a turning ring and rising dots. It sits behind its container's content. */
const bg = (pal, seed = 1, { blobs = 3, ring = true, dots = 14, blur = 70, alpha = 0.6 } = {}) => {
  const r = rnd(seed * 7919 + 13);
  const n = (x) => Math.round(x);
  let h = '';
  for (let i = 0; i < blobs; i++) {
    const s = 520 + r() * 420;
    h += `<i class="bl" data-orbit="${n(90 + r() * 140)},${n(90 + r() * 170)},${(0.25 + r() * 0.35).toFixed(2)},${(0.2 + r() * 0.3).toFixed(2)},${(r() * 6).toFixed(2)},0" style="left:${n(r() * 1080 - s / 2)}px;top:${n(r() * 1920 - s / 2)}px;width:${n(s)}px;height:${n(s)}px;background:radial-gradient(circle closest-side,${pal[i % pal.length]},${pal[i % pal.length]}00);opacity:${Math.min(1, alpha * 1.6)}"></i>`;
  }
  const c = pal[pal.length - 1];
  if (ring) {
    const s = 560 + r() * 320;
    h += `<svg class="rg" viewBox="0 0 100 100" data-orbit="40,60,0.3,0.25,${(r() * 6).toFixed(2)},${r() < 0.5 ? -9 : 9}" style="left:${n(r() * 700 - 200)}px;top:${n(200 + r() * 1200)}px;width:${n(s)}px" stroke="${c}"><circle cx="50" cy="50" r="47" stroke-width=".8" stroke-dasharray="3 5"/><circle cx="50" cy="50" r="34" stroke-width=".5"/><circle cx="50" cy="3" r="2.4" fill="${c}" stroke="none"/></svg>`;
  }
  for (let i = 0; i < dots; i++) {
    const s = 8 + r() * 22;
    h += `<i class="pt" data-drift="${n(40 + r() * 80)},${n(10 + r() * 30)},${(r() * 6).toFixed(2)}" style="left:${n(r() * 1080)}px;top:${n(r() * 1920)}px;width:${n(s)}px;height:${n(s)}px;background:${pal[i % pal.length]}"></i>`;
  }
  return `<div class="mo">${h}</div>`;
};

/** A colour that sweeps over the screen and off again between two scenes: it covers everything at a + 0.35s. */
const wipe = (a, color, from = '100% 0%') => `<div class="wp" data-wipe="${a.toFixed(3)},0.7" data-from="${from}" style="background:${color}"></div>`;

const ICONS = {   // line icons, 24x24
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 7 9-7"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M8 3v4"/><path d="M16 3v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2.5"/>',
  star: '<path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6"/><path d="M9 16h6"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M3 15h18"/><path d="M10 4v16"/>',
  bell: '<path d="M6 17v-6a6 6 0 0112 0v6l1.500 1.500h-15z"/><path d="M10 21h4"/>',
  check: '<path d="M4.500 12.500l5 5L20 7"/>',
  chat: '<path d="M4 5h16v11H11l-5 4v-4H4z"/>',
};
const icon = (name, cls = '', attrs = '') => `<svg class="ico ${cls}" ${attrs} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.check}</svg>`;

module.exports = { esc, read, at, lines, logo, LOGO_CSS, icon, bg, wipe, BRAND, tag };
