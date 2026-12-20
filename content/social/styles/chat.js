// A conversation on a phone screen: shows the mechanism working.
// data: hook, name, messages[{from: customer|bot|note, text, time}], end, cta
const { esc, read, at, lines, logo, icon, bg, wipe, BRAND, tag } = require('./common');
const PAL = ['#FF7A59', '#7C6CFF', '#FFC94D'];

module.exports = (d, he) => {
  const events = [];
  const chatAt = read(d.hook) + 0.2;
  let t = chatAt + 0.5;
  const rows = d.messages.map((m) => {
    const typing = m.from === 'bot' ? t : null;
    if (typing !== null) t += 0.7;
    const a = t;
    events.push({ type: 'pop', at: a });
    t += read(m.text) * 0.92;
    return { ...m, a, typing };
  });
  const endAt = t + 0.4;
  events.push({ type: 'whoosh', at: chatAt + 0.2 }, { type: 'whoosh', at: endAt + 0.2 });

  const row = (m) => {
    if (m.from === 'note') return `<div class="note" data-keep ${at(m.a, null, 'pop')}><span data-read>${esc(m.text)}</span></div>`;
    const dots = m.typing === null ? '' : `<div class="b bot dots" ${at(m.typing, m.a, 'pop', 0.25)}><i></i><i></i><i></i></div>`;
    return `<div class="slot ${m.from}">${dots}<div class="b ${m.from}" data-keep ${at(m.a, null, 'pop', 0.35)}><span data-read>${esc(m.text)}</span><small>${esc(m.time)}${m.from === 'bot' ? ' <b class="vv">✓✓</b>' : ''}</small></div></div>`;
  };
  return {
    font: 'Assistant:wght@400;600;700;800',
    family: 'Assistant',
    total: endAt + read(d.end, d.cta) + 1,
    events,
    css: `body{background:#F3EEE6;color:#151530}
.wall{position:absolute;inset:0;opacity:.35;background-image:radial-gradient(#d3c6b4 3px,transparent 4px),radial-gradient(#dccfbe 5px,transparent 6px);background-size:74px 74px,118px 118px;background-position:0 0,37px 51px}
.hd{position:absolute;inset:0 0 auto;height:340px;background:#1E1B4B;color:#fff;display:flex;align-items:flex-end;overflow:hidden;gap:28px;padding:0 72px 32px}
.av{width:108px;height:108px;border-radius:50%;background:#FFD9CC;color:#1E1B4B;display:grid;place-items:center}.av svg{width:60px}
.hd b{display:block;font-size:50px;font-weight:800;line-height:1.1}.hd small{font-size:34px;opacity:.85}
.log{position:absolute;left:64px;right:64px;top:380px;display:flex;flex-direction:column;gap:24px}
.slot{position:relative;display:flex}.slot.bot{justify-content:flex-end}
.b{max-width:790px;border-radius:30px;padding:24px 34px 18px;font-size:54px;line-height:1.2;font-weight:600;background:#fff;box-shadow:0 3px 4px #0002;transform-origin:${he ? '100%' : '0'} 100%}
.b.bot{background:#E6E2FF;transform-origin:${he ? '0' : '100%'} 100%}.b.customer{border-start-start-radius:6px}.b.bot{border-start-end-radius:6px}
.b small{display:block;font-size:28px;color:#5b6a71;font-weight:400;text-align:end;margin-top:4px;direction:ltr}.vv{color:#1a8fc4}
.dots{position:absolute;inset-inline-end:0;top:0;display:flex;gap:12px;padding:38px 36px}.dots i{width:18px;height:18px;border-radius:50%;background:#7C6CFF}
.note{align-self:center;max-width:880px;background:#FFE9A0;border-radius:22px;padding:20px 36px;font-size:50px;font-weight:700;line-height:1.2;text-align:center;box-shadow:0 2px 3px #0002}
.full{position:absolute;inset:0;background:#1E1B4B;color:#fff;display:flex;flex-direction:column;justify-content:center;padding:0 84px 120px}
.full h1{font-weight:800;line-height:1.1;letter-spacing:-.02em}.full .u{margin-top:60px;font-size:50px;font-weight:700;color:#FFC9B5}
.demo{position:absolute;top:1620px;left:0;right:0;text-align:center;font-size:30px;color:#5d5548}.full .logo{margin-top:80px}`,
    body: `${bg(PAL, 1, { ring: false, dots: 10, alpha: 0.35, blur: 90 })}<div class="wall"></div><div class="hd">${bg(PAL, 2, { blobs: 2, dots: 6, alpha: 0.5 })}<span class="av">${icon('chat')}</span><div><b>${esc(d.name)}</b><small>${he ? 'מענה אוטומטי' : 'Automatic replies'}</small></div></div>
<div class="log">${rows.map(row).join('')}</div><div class="demo">${he ? 'הדגמה להמחשה' : 'Illustration'}</div>
<div class="full bhook" ${at(0, chatAt + 0.3, 'cut')}>${bg(BRAND, 3, { alpha: 0.45 })}${tag(0, chatAt)}<h1 data-fit="128,80,900">${lines(d.hook)}</h1></div>
<div class="full bend" ${at(endAt, null, 'rise', 0.5)}>${bg(BRAND, 4, { alpha: 0.45 })}<h1 data-fit="120,76,800" data-read data-keep ${at(endAt + 0.4, null, 'up')}>${esc(d.end)}</h1><div class="u" data-read data-keep ${at(endAt + 1, null, 'up')}>${esc(d.cta)}</div>${logo()}</div>${wipe(chatAt - 0.2, '#FF7A59')}${wipe(endAt - 0.4, '#C8864F', '0% 100%')}`,
  };
};
