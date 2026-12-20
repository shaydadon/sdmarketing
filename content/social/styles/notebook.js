// Drawn by hand on a page: a pen writes the steps.
// data: title, steps[{when, then, icon}] (up to 4), end, cta
const { esc, read, at, logo, icon, bg } = require('./common');

module.exports = (d, he) => {
  const events = [];
  const titleAt = -0.8;                                    // already written on the first frame, which is the cover
  let t = read(d.title) + 0.1;
  const steps = d.steps.map((s) => {
    const a = t;
    const b = a + Math.max(1.1, read(s.when) * 0.62);
    t = b + read(s.then) + 0.1;
    events.push({ type: 'tick', at: a }, { type: 'pop', at: b + 0.5 });
    return { ...s, a, b };
  });
  const endAt = t + 0.3;
  events.push({ type: 'whoosh', at: endAt });

  const arrow = he ? 'M58 14C40 4 22 10 6 18M6 18l12-9M6 18l14 5' : 'M4 14C20 4 40 10 56 18M56 18l-12-9M56 18l-14 5';
  const step = (s) => `<div class="r">${icon(s.icon, 'draw', `data-keep ${at(s.a, null, 'cut', 0.9)}`)}<div class="wn" data-read data-keep ${at(s.a + 0.1, null, 'write', 0.7)}>${esc(s.when)}</div>
<div class="th"><svg class="ar draw" viewBox="0 0 62 28" data-keep ${at(s.b, null, 'cut', 0.4)}><path d="${arrow}"/></svg><span class="tx" data-read data-keep ${at(s.b + 0.2, null, 'write', 0.7)}>${esc(s.then)}</span></div></div>`;
  return {
    font: 'Playpen+Sans+Hebrew:wght@400;600;700;800',
    family: "'Playpen Sans Hebrew'",
    total: endAt + read(d.end, d.cta) + 1,
    events,
    css: `body{background:#FBF8EF;color:#1D3A8A}
.paper{position:absolute;inset:0;background-image:linear-gradient(#cfdcee 2px,transparent 2px),linear-gradient(90deg,#cfdcee 2px,transparent 2px);background-size:60px 60px}
.mg{position:absolute;top:0;bottom:0;${he ? 'right' : 'left'}:44px;width:4px;background:#F2A0A0}
.hd{position:absolute;top:216px;left:84px;right:84px}h1{position:relative;font-weight:800;line-height:1.2}
.hl{position:absolute;bottom:-14px;left:0;width:912px;height:40px}
.rows{position:absolute;top:520px;left:84px;right:84px}
.r{height:266px;display:grid;grid-template-columns:140px 1fr;column-gap:32px;align-content:start}
.ico{width:132px;height:132px;stroke-width:1.6;grid-row:1/3;margin-top:8px}
.wn{font-size:58px;font-weight:700;line-height:1.2;justify-self:start}.th{font-size:54px;font-weight:700;line-height:1.2;color:#B3261E;display:flex;gap:18px;align-items:center;margin-top:8px}
.ar{width:80px;height:40px;flex:none;stroke:#B3261E;stroke-width:3.5;fill:none;stroke-linecap:round;stroke-linejoin:round}
.end{position:absolute;inset:0;background:#FBF8EF;display:flex;flex-direction:column;justify-content:center;padding:0 84px 120px}
.end>*{position:relative}.end .paper{position:absolute}.end h2{font-weight:800;line-height:1.25}
.u{font-size:48px;font-weight:700;margin-top:60px;color:#B3261E}.end .logo{margin-top:90px}`,
    body: `${bg(['#FFE08A', '#F7B8C8', '#1D3A8A'], 5, { blobs: 2, dots: 8, alpha: 0.35, blur: 90 })}<div class="paper" style="opacity:.8"></div><div class="mg"></div>
<div class="hd"><svg class="hl draw" data-keep ${at(0.3, null, 'cut', 0.6)} viewBox="0 0 100 10" preserveAspectRatio="none" fill="none" stroke="#FFD84A" stroke-width="5"><path d="${he ? 'M99 5C70 3 40 7 1 5' : 'M1 5C40 3 70 7 99 5'}"/></svg><h1 data-fit="104,64,250" data-read data-keep ${at(titleAt, null, 'write', 0.8)}>${esc(d.title)}</h1></div>
<div class="rows">${steps.map(step).join('')}</div>
<div class="end" ${at(endAt, null, 'rise', 0.5)}>${bg(['#FFE08A', '#F7B8C8', '#1D3A8A'], 6, { alpha: 0.4, blur: 80 })}<div class="paper" style="opacity:.7"></div><h2 data-fit="124,70,560" data-read data-keep ${at(endAt + 0.4, null, 'write', 0.9)}>${esc(d.end)}</h2><div class="u" data-read data-keep ${at(endAt + 1.2, null, 'fade')}>${esc(d.cta)}</div>${logo()}</div>`,
  };
};
