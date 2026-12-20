// Poster typography: one short sentence per screen, hard cuts, loud flat colours.
// data: lines[], end, cta
const { esc, read, at, logo, bg: layer, BRAND, tag } = require('./common');

const COLOURS = [['#1B3BFF', '#FFE14D', '#4a64ff'], ['#FFE14D', '#111', '#ffcf00'], ['#FF5A36', '#111', '#ff7d5f'],
  ['#fff', '#1B3BFF', '#e6eaff'], ['#111', '#FF9AD5', '#2b2b2b'], ['#7B5CFF', '#fff', '#9a82ff']];
const SHAPES = ['<circle cx="900" cy="300" r="420"/>', '<rect x="-200" y="1180" width="1500" height="460" transform="rotate(-12 540 1400)"/>',
  '<path d="M0 1920L1080 900V1920z"/>', '<circle cx="120" cy="1500" r="520"/>',
  '<rect x="640" y="-100" width="300" height="2200" transform="rotate(14 780 960)"/>', '<path d="M0 0H1080L0 900z"/>'];

module.exports = (d, he) => {
  const events = [];
  let t = 0;
  const cards = d.lines.map((text, i) => {
    const a = t;
    t += read(text) + 0.15;
    if (i) events.push({ type: 'tick', at: a });
    return { text, a, b: t };
  });
  const endAt = t;
  events.push({ type: 'whoosh', at: endAt });

  const card = (c, i, last) => {
    const [bg, fg, sh] = i && !last ? COLOURS[i % COLOURS.length] : ['#0A0A0A', '#D9A57A', '#3A2A1E'];   // opening and ending in the site's colours
    const words = c.text.split(' ').map((w, k) => `<span class="w" data-keep ${at(i ? c.a + 0.07 * k : 0, null, i ? 'slam' : 'cut', 0.22)}>${esc(w)}</span>`).join(' ');
    return `<section ${at(c.a, c.b, 'cut')} style="background:${bg};color:${fg}" class="al${last ? 0 : i % 3}${last ? ' bend' : ''}">${layer(last || !i ? BRAND : [sh, fg, sh], i + 7, { blobs: last || !i ? 2 : 1, dots: 12, alpha: 0.45, blur: last || !i ? 80 : 40 })}${i ? '' : tag(0, c.b)}<svg class="sh" viewBox="0 0 1080 1920" fill="${sh}"><g>${SHAPES[i % SHAPES.length]}</g></svg>
<h1 data-fit="${last ? '270,120,800' : '380,150,1250'}" data-read>${words}</h1>${last ? `<div class="u" data-read>${esc(d.cta)}</div>${logo()}` : ''}</section>`;
  };
  return {
    font: 'Karantina:wght@700',
    family: 'Karantina',
    total: endAt + read(d.end, d.cta) + 0.8,
    events,
    css: `section{position:absolute;inset:0;padding:220px 72px 340px;display:flex;flex-direction:column;justify-content:center;overflow:hidden}
.al1{justify-content:flex-end}.al2{justify-content:flex-start}.sh{position:absolute;inset:0}
h1{position:relative;font-weight:700;line-height:.9;width:936px}.w{display:inline-block;transform-origin:${he ? '100%' : '0'} 50%}
.u{position:relative;font:700 52px Heebo,sans-serif;margin-top:56px}section .logo{position:relative;margin-top:70px}`,
    body: cards.map((c, i) => card(c, i)).join('') + card({ text: d.end, a: endAt, b: null }, cards.length, true),
    extra: "window.extra=(t)=>document.querySelectorAll('section').forEach((s)=>{s.querySelector('.sh g').style.transform='scale('+(1+Math.max(0,t-s.dataset.in)*0.05)+')';});",
  };
};
