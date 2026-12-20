// A live computer screen: a form is sent and the rest happens by itself.
// data: form{url, title, fields[[label, value]], send}, sheet{title, cols[3], row[3]}, reply{title, text},
//       remind{title, text}, captions[4] (form, sheet, reply, reminder), end, cta
const { esc, read, at, logo, icon, bg, wipe, BRAND, tag } = require('./common');

module.exports = (d, he) => {
  const c = d.captions;
  let t = 0.9;
  const fields = d.form.fields.map(([label, value]) => {
    const a = t, len = 0.3 + value.length * 0.045;
    t += len + 0.3;
    return { label, value, a, len };
  });
  const click = Math.max(t + 0.5, read(c[0]));
  const s1 = click + 0.4;
  const s2 = s1 + read(c[1]) + 0.9;
  const s3 = s2 + read(c[2], d.reply.text) + 0.2;
  const s4 = s3 + read(c[3], d.remind.text) + 0.2;
  const events = [{ type: 'tick', at: click }, { type: 'whoosh', at: s1 + 0.2 }, { type: 'pop', at: s1 + 0.8 },
    { type: 'pop', at: s2 + 0.3 }, { type: 'pop', at: s3 + 0.3 }, { type: 'whoosh', at: s4 + 0.2 }];
  const cursor = [[0, '#go', 60, 260], ...fields.map((f, i) => [f.a, `#f${i}`, he ? 60 : -60, 10]),
    [click - 0.6, `#f${fields.length - 1}`, 0, 10], [click - 0.1, '#go', 0, 0]];

  const cap = (k, a, b) => `<h2 class="cap" data-fit="104,64,240" data-read data-keep ${at(a, b, k ? 'up' : 'cut')}>${esc(c[k])}</h2>`;
  const bar = (title) => `<div class="bar" dir="ltr"><i></i><i></i><i></i><span>${esc(title)}</span></div>`;
  const toast = (o, ic, a, cls) => `<div class="toast ${cls}" ${at(a, null, 'side', 0.5)}>${icon(ic)}<div><b>${esc(o.title)}</b><p data-read>${esc(o.text)}</p></div></div>`;
  const ghost = (w) => `<tr>${d.sheet.cols.map((_, i) => `<td><i style="width:${w - i * 9}%"></i></td>`).join('')}</tr>`;
  return {
    font: 'Noto+Sans+Hebrew:wght@400;600;800',
    family: "'Noto Sans Hebrew'",
    total: s4 + read(d.end, d.cta) + 1,
    events,
    css: `body{background:linear-gradient(160deg,#BFE6FF,#6DB9F2 55%,#2F7FD0);color:#0E2238}
.cap{position:absolute;top:216px;left:72px;right:72px;font-weight:800;line-height:1.12;letter-spacing:-.02em}
.win{position:absolute;left:72px;right:72px;background:#fff;border-radius:26px;overflow:hidden;box-shadow:0 40px 80px #0b2c4d55}
.bar{height:70px;background:#E9EEF3;display:flex;align-items:center;gap:14px;padding:0 28px;font-size:28px;color:#50606f}.bar i{width:20px;height:20px;border-radius:50%;background:#FF6058}.bar i:nth-child(2){background:#FFBD2E}.bar i:nth-child(3){background:#28C941}.bar span{margin:auto}
.form{top:520px;padding-bottom:52px}.form h3{font-size:56px;font-weight:800;margin:44px 52px 10px}.fl{margin:26px 52px 0}.fl label{font-size:36px;color:#50606f}
.in{height:104px;border:3px solid #C9D5E0;border-radius:16px;font-size:48px;font-weight:600;padding:0 28px;display:flex;align-items:center;margin-top:8px}
.go{margin:44px 52px 0;height:116px;border-radius:18px;background:#1667C7;color:#fff;font-size:50px;font-weight:800;display:grid;place-items:center}
.sheet{top:520px}.sheet table{width:100%;border-collapse:collapse;table-layout:fixed}.sheet th,.sheet td{height:108px;border:2px solid #DCE4EB;font-size:42px;text-align:start;padding:0 22px;white-space:nowrap;overflow:hidden}.sheet th{background:#5B3FD9;color:#fff;font-weight:800}
.sheet td i{display:block;height:22px;border-radius:9px;background:#E4EAF0}.new td{background:#FFF2B8;font-weight:800;font-size:44px}
.toast{position:absolute;left:72px;right:72px;background:#fff;border-radius:30px;padding:34px 38px;display:flex;gap:32px;align-items:center;box-shadow:0 24px 50px #0b2c4d55}.toast .ico{width:104px;height:104px;flex:none;color:#1667C7}.toast b{font-size:38px;color:#50606f;font-weight:600}.toast p{font-size:50px;font-weight:800;line-height:1.2}
.t1{top:1090px}.t2{top:1330px}.cur{position:absolute;left:0;top:0;width:80px;height:80px}
.end{position:absolute;inset:0;background:#0E2238;color:#fff;display:flex;flex-direction:column;justify-content:center;padding:0 72px 120px}.end h1{font-weight:800;line-height:1.14}.u{font-size:48px;font-weight:600;color:#9FD4FF;margin-top:54px}.end .logo{margin-top:80px}
.demo{position:absolute;top:1620px;left:0;right:0;text-align:center;font-size:30px;color:#06233f}`,
    body: `${bg(['#FFFFFF', '#FFB199', '#1667C7'], 12, { alpha: 0.5, blur: 90 })}${tag(0, s1)}${cap(0, 0, s1)}${cap(1, s1, s2)}${cap(2, s2, s3)}${cap(3, s3, s4 + 0.5)}
<div class="win form" ${at(0, s1 + 0.3, 'cut')}>${bar(d.form.url)}<h3>${esc(d.form.title)}</h3>${fields.map((f, i) => `<div class="fl"><label>${esc(f.label)}</label><div class="in" id="f${i}"><div data-type="${f.a.toFixed(2)},${f.len.toFixed(2)}">${esc(f.value)}</div></div></div>`).join('')}<div class="go" id="go">${esc(d.form.send)}</div></div>
<div class="win sheet" ${at(s1, null, 'up', 0.5)}>${bar(d.sheet.title)}<table><tr>${d.sheet.cols.map((x) => `<th>${esc(x)}</th>`).join('')}</tr>${ghost(70)}${ghost(55)}<tr class="new" ${at(s1 + 0.7, null, 'side', 0.5)}>${d.sheet.row.map((x) => `<td><span data-read>${esc(x)}</span></td>`).join('')}</tr></table></div>
${toast(d.reply, 'mail', s2 + 0.3, 't1')}${toast(d.remind, 'bell', s3 + 0.3, 't2')}<div class="demo">${he ? 'הדגמה להמחשה' : 'Illustration'}</div>
<div ${at(0, s1, 'cut')}><svg class="cur" data-path='${JSON.stringify(cursor)}' viewBox="0 0 24 24"><path d="M1 1l15 11-7 1-3.500 7z" fill="#111" stroke="#fff" stroke-width="1.5"/></svg></div>
<div class="end bend" ${at(s4, null, 'rise', 0.5)}>${bg(BRAND, 13, { alpha: 0.45 })}<h1 data-fit="130,80,800" data-read data-keep ${at(s4 + 0.35, null, 'up')}>${esc(d.end)}</h1><div class="u" data-read data-keep ${at(s4 + 1, null, 'up')}>${esc(d.cta)}</div>${logo()}</div>${wipe(click, '#1667C7')}${wipe(s4 - 0.4, '#C8864F', '0% 100%')}`,
    extra: `window.extra=(t)=>{document.getElementById('go').style.transform=t>${click}&&t<${click + 0.18}?'scale(.95)':'none';};`,
  };
};
