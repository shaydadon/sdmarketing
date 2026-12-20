// Before and after, on one screen.
// data: hook, before, after (the two labels), rows[{before, after, icon, icon2}], end, cta
const { esc, read, at, lines, logo, icon, bg, wipe, BRAND, tag } = require('./common');
const HOT = ['#FFB199', '#FFE14D', '#2A0E3F'];

module.exports = (d) => {
  const events = [];
  const hookEnd = read(d.hook) + 0.2;
  let t = hookEnd;
  const rows = d.rows.map((r) => {
    const a = t;
    const b = a + read(r.before) * 0.95;
    t = b + read(r.after) + 0.35;
    events.push({ type: 'tick', at: a }, { type: 'pop', at: b });
    return { ...r, a, b, z: t };
  });
  const endAt = t;
  events.push({ type: 'whoosh', at: hookEnd }, { type: 'whoosh', at: endAt + 0.2 });

  const half = (cls, label, items) => `<div class="h ${cls}"><span class="lb">${esc(label)}</span>${items.join('')}</div>`;
  const line = (text, ic, a, z, fx) => `<div class="c" data-keep ${at(a, z, fx, 0.4)}>${icon(ic)}<h2 data-fit="116,64,440" data-read>${esc(text)}</h2></div>`;
  return {
    font: 'Rubik:wght@500;700;900',
    family: 'Rubik',
    total: endAt + read(d.end, d.cta) + 1,
    events,
    css: `.h{position:absolute;left:0;right:0;overflow:hidden}.bf{top:0;height:900px;background:#CFCFD4;color:#3b3b42}.af{top:900px;bottom:0;background:#FF6B3D;color:#2A0E3F}
.lb{position:absolute;font-size:46px;font-weight:700;padding:12px 34px;border-radius:99px;inset-inline-start:72px;color:#fff}.bf .lb{top:216px;background:#3b3b42}.af .lb{top:64px;background:#2A0E3F}
.c{position:absolute;left:72px;right:72px;height:440px;display:flex;gap:44px;align-items:center}.bf .c{top:350px}.af .c{top:190px}
.c h2{flex:1;min-width:0;font-weight:900;line-height:1.08;letter-spacing:-.02em}.ico{width:230px;height:230px;flex:none;stroke-width:1.7}
.bf .ico{transform:rotate(-9deg);opacity:.75}.knob{position:absolute;left:0;right:0;top:888px;height:24px;background:#fff}
.full{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 72px 120px}.full h1{font-weight:900;line-height:1.05;letter-spacing:-.03em}
.hk{padding:0 72px 120px;background:linear-gradient(#CFCFD4 900px,#FF6B3D 900px);color:#0b0b0d}.hk h1{color:#0A0A0A;background:#F5F4F0;padding:54px 48px;border-radius:36px}
.en{background:#2A0E3F;color:#fff}.en .u{color:#FFB199}.u{font-size:50px;font-weight:700;margin-top:56px}.full .logo{margin-top:80px}`,
    body: `${half('bf', d.before, [bg(['#B8B8BF', '#E2E2E6', '#9a9aa3'], 8, { ring: false, dots: 6, alpha: 0.5 }), ...rows.map((r) => line(r.before, r.icon, r.a, r.z, 'side'))])}${half('af', d.after, [bg(HOT, 9, { dots: 16 }), ...rows.map((r) => line(r.after, r.icon2, r.b, r.z, 'pop'))])}<div class="knob"></div>
<div class="full hk bhook" ${at(0, hookEnd, 'cut')}>${bg(BRAND, 10, { alpha: 0.5 })}${tag(0, hookEnd)}<h1 data-fit="150,84,900">${lines(d.hook)}</h1></div>
<div class="full en bend" ${at(endAt, null, 'rise', 0.5)}>${bg(BRAND, 11, { alpha: 0.45 })}<h1 data-fit="150,84,800" data-read data-keep ${at(endAt + 0.35, null, 'up')}>${esc(d.end)}</h1><div class="u" data-read data-keep ${at(endAt + 1, null, 'up')}>${esc(d.cta)}</div>${logo()}</div>${wipe(hookEnd - 0.4, '#FF6B3D')}${wipe(endAt - 0.4, '#C8864F', '0% 100%')}`,
  };
};
