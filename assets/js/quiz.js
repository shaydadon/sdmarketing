// "Which automation fits your business?" quiz (includes/quiz.php): one question at a time, then a
// suggested demo and a WhatsApp link with the answers written in.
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

  function show(i) {
    cur = i;
    steps.forEach((s, j) => s.classList.toggle('cur', j === i));
    count.textContent = `${i + 1}/${steps.length}`;
    bar.style.width = `${((i + 1) / steps.length) * 100}%`;
    back.hidden = i === 0;
    next.disabled = !picked(steps[i]);
    nextLabel.textContent = i === steps.length - 1 ? (isEn ? 'See the result' : 'לתוצאה') : (isEn ? 'Next' : 'הבא');
  }

  function demoFor(a) {
    const r = cfg.rules;
    if (r.loss[a.loss]) return r.loss[a.loss];
    if (a.loss === 'slow') return r.slow[a.biz] || r.slow['*'];
    return r.biz[a.biz] || r.biz.other;
  }

  function finish() {
    const a = {}; const labels = {};
    steps.forEach((s) => { const c = picked(s); a[s.dataset.key] = c.value; labels[s.dataset.key] = c.dataset.label; });
    const id = demoFor(a);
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
    result.querySelectorAll('[data-quiz-demo-link]').forEach((l) => { l.href = `#demo-${id}`; });
    const m = cfg.msg;
    const text = [m.intro, `• ${m.biz}: ${labels.biz}`, `• ${m.loss}: ${labels.loss}`, `• ${m.time}: ${labels.time}`, m.end].join('\n');
    result.querySelector('[data-quiz-wa]').href = `https://wa.me/${cfg.wa}?text=${encodeURIComponent(text)}`;
    form.hidden = true;
    result.hidden = false;
    result.focus({ preventScroll: true });
    box.closest('section').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    track('quiz_complete', { business: a.biz, lost_at: a.loss, time_on: a.time, suggestion: id });
  }

  form.addEventListener('change', (e) => {
    if (e.target.matches('input[type=radio]')) next.disabled = false;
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
