// "Which automation fits your business?" quiz (includes/quiz.php): one question at a time, then a
// suggested demo and a WhatsApp link with the answers written in. Questions 2 and 3 take several answers.
(() => {
  const box = document.querySelector('[data-quiz]');
  if (!box) return;
  const cfg = JSON.parse(box.dataset.quizCfg || '{}');
  const form = box.querySelector('[data-quiz-form]');
  const steps = [...box.querySelectorAll('[data-quiz-step]')];
  const nav = box.querySelector('[data-quiz-nav]');
  const prog = box.querySelector('[data-quiz-prog]');
  const bar = box.querySelector('[data-quiz-bar]');
  const count = box.querySelector('[data-quiz-count]');
  const next = box.querySelector('[data-quiz-next]');
  const nextLabel = box.querySelector('[data-quiz-next-label]');
  const back = box.querySelector('[data-quiz-back]');
  const result = box.querySelector('[data-quiz-result]');
  const isEn = document.documentElement.lang === 'en';
  const track = (name, params) => { if (window.gtag) window.gtag('event', name, params || {}); };
  let cur = 0;

  box.classList.add('is-on');
  nav.hidden = false;
  prog.hidden = false;

  const picked = (step) => step.querySelector('input:checked');
  const allPicked = (step) => [...step.querySelectorAll('input:checked')];

  function show(i) {
    cur = i;
    steps.forEach((s, j) => s.classList.toggle('cur', j === i));
    count.textContent = `${i + 1}/${steps.length}`;
    bar.style.width = `${((i + 1) / steps.length) * 100}%`;
    back.hidden = i === 0;
    next.disabled = !picked(steps[i]);
    nextLabel.textContent = i === steps.length - 1 ? (isEn ? 'See the result' : 'לתוצאה') : (isEn ? 'Next' : 'הבא');
  }

  // Every answer adds points to the demos it fits (cfg.scores, see includes/quiz.php). The suggestion
  // is a demo that solves a problem picked in question 2 (any demo when the answer was "not sure"):
  // the one made for this business type if there is one, otherwise the one with the most points.
  // The other demos with 3 points or more follow as further matches, best first.
  function demosFor(a) {
    const sc = cfg.scores;
    const pts = {}; const lossPts = {};
    const add = (m, to) => Object.entries(m || {}).forEach(([id, n]) => { to[id] = (to[id] || 0) + n; });
    const bizPts = sc.biz[a.biz] || {};
    add(bizPts, pts);
    a.loss.forEach((v) => { add(sc.loss[v], pts); add(sc.loss[v], lossPts); });
    a.time.forEach((v) => add(sc.time[v], pts));
    const order = Object.keys(cfg.demos);
    const byPts = (x, y) => (pts[y] - pts[x]) || ((bizPts[y] || 0) - (bizPts[x] || 0)) || (order.indexOf(x) - order.indexOf(y));
    const scored = order.filter((id) => pts[id] > 0);
    if (!scored.length) return [order[0]];
    const solves = scored.filter((id) => lossPts[id] >= 3);
    const pool = solves.length ? solves : scored;
    const main = [...pool].sort((x, y) => ((bizPts[y] || 0) - (bizPts[x] || 0)) || byPts(x, y))[0];
    return [main, ...scored.filter((id) => id !== main && pts[id] >= 3).sort(byPts)];
  }

  function finish() {
    const a = {}; const labels = {};
    steps.forEach((s) => {
      const c = allPicked(s);
      a[s.dataset.key] = c.map((i) => i.value);
      labels[s.dataset.key] = c.map((i) => i.dataset.label).join(', ');
    });
    a.biz = a.biz[0];
    const [id, ...more] = demosFor(a);
    const d = cfg.demos[id];
    result.querySelector('[data-quiz-title]').textContent = d.title;
    result.querySelector('[data-quiz-sub]').textContent = d.sub;
    // The poster is created here, not in the HTML: an <img> with no src reads as a broken image.
    let img = result.querySelector('[data-quiz-poster]');
    if (!img) {
      img = Object.assign(document.createElement('img'), { width: 540, height: 960, decoding: 'async' });
      img.dataset.quizPoster = '';
      result.querySelector('.qz-thumb').prepend(img);
    }
    img.src = d.poster; img.alt = d.title;
    const flow = result.querySelector('[data-quiz-flow]');
    flow.replaceChildren(...d.flow.map((t) => { const li = document.createElement('li'); li.textContent = t; return li; }));
    result.querySelectorAll('.qz-thumb, .qz-watch').forEach((l) => { l.href = `#demo-${id}`; });
    const also = result.querySelector('[data-quiz-also]');
    also.querySelector('[data-quiz-also-list]').replaceChildren(...more.slice(0, 3).map((m) => {
      const li = document.createElement('li');
      const l = Object.assign(document.createElement('a'), { href: `#demo-${m}`, textContent: cfg.demos[m].title });
      l.dataset.quizDemoLink = '';
      li.append(l);
      return li;
    }));
    also.hidden = !more.length;
    const m = cfg.msg;
    const text = [m.intro, `• ${m.biz}: ${labels.biz}`, `• ${m.loss}: ${labels.loss}`, `• ${m.time}: ${labels.time}`, m.end].join('\n');
    result.querySelector('[data-quiz-wa]').href = `https://wa.me/${cfg.wa}?text=${encodeURIComponent(text)}`;
    form.hidden = true;
    result.hidden = false;
    result.focus({ preventScroll: true });
    box.closest('section').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    track('quiz_complete', { business: a.biz, lost_at: a.loss.join(','), time_on: a.time.join(','), suggestion: id });
  }

  form.addEventListener('change', (e) => {
    const t = e.target;
    // "Not sure yet" can't be picked together with a real answer.
    if (t.type === 'checkbox' && t.checked) {
      t.closest('[data-quiz-step]').querySelectorAll('input:checked').forEach((o) => {
        if (o !== t && ('exclusive' in t.dataset || 'exclusive' in o.dataset)) o.checked = false;
      });
    }
    next.disabled = !picked(steps[cur]);
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!picked(steps[cur])) return;
    if (cur === 0) track('quiz_start');
    if (cur < steps.length - 1) {
      show(cur + 1);
      steps[cur].querySelector('input:checked, input')?.focus({ preventScroll: true });
    } else finish();
  });
  back.addEventListener('click', () => { if (cur > 0) { show(cur - 1); picked(steps[cur])?.focus(); } });
  box.querySelector('[data-quiz-restart]').addEventListener('click', () => {
    form.reset();
    result.hidden = true;
    form.hidden = false;
    show(0);
    steps[0].querySelector('input')?.focus({ preventScroll: true });
  });
  // Opening the suggested demo: scroll to its card and start its video.
  result.addEventListener('click', (e) => {
    const l = e.target.closest('[data-quiz-demo-link]');
    if (!l) return;
    const card = document.querySelector(l.getAttribute('href'));
    if (!card) return;
    e.preventDefault();
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card.querySelector('video')?.play?.().catch(() => {});
  });

  show(0);
})();
