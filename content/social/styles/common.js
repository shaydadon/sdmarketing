// Shared by the video styles.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Seconds a text stays on screen: time to notice it, then an unhurried reading pace. */
const read = (...texts) => Math.max(1.5, 0.9 + texts.join(' ').split(/\s+/).filter(Boolean).length * 0.36);

/** Timing attributes: at(in, out, effect, duration). */
const at = (a, b, fx = 'fade', d) => `data-in="${a.toFixed(3)}"${b == null ? '' : ` data-out="${b.toFixed(3)}"`} data-fx="${fx}"${d ? ` data-d="${d}"` : ''}`;

/** An opening line by line: the first line is there at once, the rest follow. */
const lines = (text) => text.split('\n').map((l, k) => `<span class="ol" data-read data-keep ${at(k * 1.1, null, k ? 'up' : 'cut')}>${esc(l)}</span>`).join('');

const logo = () => '<span class="logo" dir="ltr"><svg viewBox="0 0 24 24"><rect x="3" y="13" width="4" height="8" rx="1"/><rect x="10" y="8" width="4" height="13" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/></svg><span><b>SD</b>marketing</span></span>';
const LOGO_CSS = '.ol{display:block}.logo{display:inline-flex;align-items:center;align-self:flex-start;gap:16px;font:500 46px Heebo,sans-serif;letter-spacing:-.02em}.logo b{font-weight:900}.logo svg{width:46px;height:46px;fill:currentColor}';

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

module.exports = { esc, read, at, lines, logo, LOGO_CSS, icon };
