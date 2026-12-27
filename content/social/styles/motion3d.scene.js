// The 3D scene of motion3d.js, run inside the page. Every frame is a pure function of time.
(function () {
  const { plan, endAt, he, name, labels: TX } = window.S3;
  const T = window.THREE;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const out = (x) => 1 - (1 - clamp(x)) ** 4;
  const io = (x) => ((x = clamp(x)) < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
  const back = (x) => { x = clamp(x); return 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; };
  const lerp = (a, b, p) => a + (b - a) * p;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const COPPER = '#C8864F', SAND = '#F5F4F0', INK = '#15110e';
  let R, scene, cam, phone, screen, rings, dust, dustBase, bits, bitBase, lamp, logo3, shots = {}, views = [];

  // ---- pictures drawn on canvas ----
  const tex = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.direction = he ? 'rtl' : 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle';
    draw(g, w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    return t;
  };
  const box = (g, x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  /** Text that shrinks and wraps until it fits its box. */
  const write = (g, s, x, y, w, h, size, color, weight = 900) => {
    let ls;
    for (; ; size -= 3) {
      g.font = `${weight} ${size}px Rubik`;
      ls = [''];
      for (const word of String(s).split(' ')) {
        const j = (ls[ls.length - 1] + ' ' + word).trim();
        if (g.measureText(j).width > w && ls[ls.length - 1]) ls.push(word); else ls[ls.length - 1] = j;
      }
      if (size < 24 || (ls.length * size * 1.12 <= h && ls.every((l) => g.measureText(l).width <= w))) break;
    }
    g.fillStyle = color;
    ls.forEach((l, i) => g.fillText(l, x, y + (i - (ls.length - 1) / 2) * size * 1.12));
  };
  const line = (g, x, y, w, c = '#d9d2c8', h = 22) => box(g, x, y, w, h, h / 2, c);
  const SHOT = {
    base(g, w, h, bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); box(g, w / 2 - 85, 26, 170, 42, 21, '#000'); },
    app(g, w, h) { SHOT.base(g, w, h, '#241810'); const a = 330; const q = g.createLinearGradient(0, 380, 0, 720); q.addColorStop(0, '#E9B486'); q.addColorStop(1, '#A9622E'); box(g, (w - a) / 2, 390, a, a, 80, q); write(g, '?', w / 2, 570, a, a, 260, '#fff'); write(g, name, w / 2, 810, w - 90, 90, 56, SAND, 700); },
    store(g, w, h) {
      SHOT.base(g, w, h, SAND); write(g, TX.store, w / 2, 150, w - 80, 80, 58, INK);
      for (let i = 0; i < 4; i++) { const y = 240 + i * 175; box(g, 40, y, w - 80, 150, 34, '#fff'); const s = he ? w - 175 : 65; box(g, s, y + 20, 110, 110, 28, [COPPER, '#3A2A1E', '#D9A57A', '#7a5a44'][i]); line(g, he ? 230 : 200, y + 42, 190); line(g, he ? 290 : 200, y + 86, 130, '#e8e2d9'); box(g, he ? 65 : w - 185, y + 48, 120, 56, 28, '#efe7dd'); }
      box(g, 40, h - 175, w - 80, 110, 40, INK); write(g, TX.wait, w / 2, h - 118, w - 140, 80, 48, SAND, 700);
    },
    site(g, w, h) {
      SHOT.base(g, w, h, '#fff'); box(g, 36, 96, w - 72, 72, 36, '#f0ece6'); line(g, w / 2 - 110, 121, 220, '#b9aea2');
      const q = g.createLinearGradient(0, 200, w, 560); q.addColorStop(0, '#D9A57A'); q.addColorStop(1, '#8b4f25'); box(g, 36, 196, w - 72, 370, 40, q); write(g, name, w / 2, 340, w - 150, 170, 84, '#fff'); box(g, w / 2 - 110, 450, 220, 66, 33, '#fff');
      for (let i = 0; i < 2; i++) { box(g, 36 + i * ((w - 90) / 2 + 18), 596, (w - 90) / 2, 230, 32, '#f3eee8'); line(g, 70 + i * ((w - 90) / 2 + 18), 760, 150, '#cfc4b8'); box(g, 60 + i * ((w - 90) / 2 + 18), 622, (w - 90) / 2 - 48, 110, 22, i ? '#3A2A1E' : COPPER); }
      line(g, 60, 870, w - 120, '#e4dcd2'); line(g, 110, 915, w - 220, '#e4dcd2');
    },
    install(g, w, h) { SHOT.site(g, w, h); g.fillStyle = '#0009'; g.fillRect(0, 0, w, h); box(g, 24, h - 440, w - 48, 416, 54, '#fff'); box(g, w / 2 - 62, h - 400, 124, 124, 34, COPPER); write(g, '+', w / 2, h - 334, 120, 120, 110, '#fff'); box(g, 60, h - 236, w - 120, 150, 50, INK); write(g, TX.add, w / 2, h - 160, w - 170, 120, 58, '#fff', 700); },
    home(g, w, h) {
      const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#6b4226'); q.addColorStop(1, '#1c120c'); SHOT.base(g, w, h, q);
      const s = 118, gap = (w - s * 4) / 5;
      for (let i = 0; i < 20; i++) { const x = gap + (i % 4) * (s + gap), y = 150 + Math.floor(i / 4) * 172; if ((i > 4 && i < 7) || (i > 8 && i < 11)) continue; box(g, x, y, s, s, 32, ['#ffffff2e', '#ffffff1f', '#d9a57a55'][i % 3]); }
      box(g, w / 2 - 134, 330, 268, 268, 68, SAND); [[0, 80], [1, 125], [2, 170]].forEach(([i, b]) => box(g, w / 2 - 78 + i * 58, 550 - b, 40, b, 10, COPPER)); write(g, name, w / 2, 640, 330, 56, 46, '#fff', 700);
    },
    chat(g, w, h) { SHOT.base(g, w, h, '#efe6db'); box(g, 0, 90, w, 120, 0, INK); write(g, name, w / 2, 150, w - 90, 80, 52, SAND, 700); [[1, 300], [0, 400], [1, 240], [0, 340], [0, 260]].forEach(([me, l], i) => { const y = 260 + i * 150; box(g, me ? 36 : w - 36 - l, y, l, 112, 36, me ? '#fff' : COPPER); line(g, (me ? 36 : w - 36 - l) + 34, y + 34, l - 68, me ? '#cfc4b8' : '#ffffffb0', 18); line(g, (me ? 36 : w - 36 - l) + 34, y + 68, (l - 68) * 0.6, me ? '#ded6cc' : '#ffffff70', 18); }); },
    search(g, w, h) { SHOT.base(g, w, h, '#fff'); box(g, 36, 120, w - 72, 110, 55, '#f0ece6'); g.strokeStyle = COPPER; g.lineWidth = 10; g.beginPath(); g.arc(he ? w - 95 : 95, 170, 22, 0, 7); g.stroke(); line(g, 150, 164, w - 320, '#b9aea2'); for (let i = 0; i < 4; i++) { const y = 275 + i * 180; box(g, 36, y, w - 72, 155, 34, i ? '#f6f2ed' : COPPER); if (!i) write(g, name, w / 2, y + 78, w - 130, 110, 62, '#fff'); else { line(g, 70, y + 45, w - 200, '#cfc4b8'); line(g, 70, y + 90, w - 260, '#e4dcd2'); } } },
    list(g, w, h) { SHOT.base(g, w, h, SAND); write(g, name, w / 2, 160, w - 90, 90, 62, INK); for (let i = 0; i < 5; i++) { const y = 250 + i * 145; box(g, 36, y, w - 72, 120, 34, '#fff'); box(g, he ? w - 130 : 60, y + 26, 68, 68, 22, i < 3 ? COPPER : '#e4dcd2'); if (i < 3) { g.strokeStyle = '#fff'; g.lineWidth = 10; g.lineCap = 'round'; const x = he ? w - 130 : 60; g.beginPath(); g.moveTo(x + 18, y + 61); g.lineTo(x + 31, y + 74); g.lineTo(x + 52, y + 46); g.stroke(); } line(g, he ? 100 : 165, y + 50, w - 280, '#cfc4b8'); } },
    form(g, w, h) { SHOT.base(g, w, h, '#fff'); write(g, name, w / 2, 170, w - 90, 90, 62, INK); for (let i = 0; i < 3; i++) { const y = 270 + i * 175; box(g, 40, y, w - 80, 135, 32, '#f3eee8'); line(g, he ? w - 330 : 80, y + 56, 250, '#b9aea2'); } box(g, 40, 830, w - 80, 135, 46, COPPER); line(g, w / 2 - 90, 884, 180, '#fff', 26); },
  };

  // ---- solid things ----
  const metal = (c, r = 0.28) => new T.MeshStandardMaterial({ color: c, metalness: 0.85, roughness: r });
  /** A slab with rounded corners and writing on its front. */
  const slab = (s, w, h, { fill = SAND, ink = INK, size = 92, side = COPPER, deep = 0.2, draw } = {}) => {
    const g = new T.Group(), k = 300;
    g.add(new T.Mesh(new T.RoundedBoxGeometry(w, h, deep, 5, Math.min(0.09, deep / 2)), metal(side, 0.35)));
    const m = new T.Mesh(face(w - 0.07, h - 0.07, 0.12), new T.MeshBasicMaterial({ toneMapped: false, map: tex(w * k, h * k, (c, W, H) => { c.fillStyle = fill; c.fillRect(0, 0, W, H); if (draw) draw(c, W, H); else write(c, s, W / 2, H / 2 + 3, W - 44, H - 26, size, ink); }) }));
    m.position.z = deep / 2 + 0.004; g.add(m);
    return g;
  };
  /** A flat rounded rectangle whose picture covers it exactly. */
  function face(w, h, r) {
    const s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const g = new T.ShapeGeometry(s, 12), p = g.attributes.position, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - x) / w, (p.getY(i) - y) / h);
    return g;
  }

  function build() {
    R = new T.WebGLRenderer({ canvas: document.getElementById('gl'), alpha: true, antialias: true, preserveDrawingBuffer: true });
    R.setSize(1080, 1920, false); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    scene = new T.Scene(); cam = new T.PerspectiveCamera(34, 1080 / 1920, 0.1, 60);
    const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.7;
    const key = new T.DirectionalLight('#ffe2c4', 2.2); key.position.set(3, 5, 6); scene.add(key);
    lamp = new T.PointLight('#ff9a4a', 60, 14); scene.add(lamp);

    phone = new T.Group(); scene.add(phone);
    phone.add(new T.Mesh(new T.RoundedBoxGeometry(2.14, 4.3, 0.26, 8, 0.13), metal('#4a3a30', 0.2)));
    const glass = new T.Mesh(face(2.06, 4.22, 0.3), new T.MeshBasicMaterial({ color: '#050505' })); glass.position.z = 0.132; phone.add(glass);
    screen = new T.Mesh(face(1.94, 4.1, 0.25), new T.MeshBasicMaterial({ toneMapped: false })); screen.position.z = 0.137; phone.add(screen);
    const rear = new T.Mesh(face(2.04, 4.2, 0.3), new T.MeshPhysicalMaterial({ color: '#8d5a34', metalness: 0.55, roughness: 0.3, clearcoat: 1 })); rear.rotation.y = Math.PI; rear.position.z = -0.133; phone.add(rear);
    const bump = new T.Mesh(new T.RoundedBoxGeometry(0.86, 0.86, 0.1, 5, 0.05), metal('#3a2a1e')); bump.position.set(0.48, 1.55, -0.16); phone.add(bump);
    [[0.3, 1.73], [0.66, 1.37]].forEach(([x, y]) => { const l = new T.Mesh(new T.TorusGeometry(0.13, 0.045, 12, 32), metal('#111', 0.1)); l.position.set(x, y, -0.22); phone.add(l); });

    rings = new T.Group(); scene.add(rings);
    [[2.0, 0.022], [2.35, 0.012]].forEach(([r, w]) => { const m = new T.Mesh(new T.TorusGeometry(r, w, 10, 120), new T.MeshStandardMaterial({ color: COPPER, emissive: '#c8712c', emissiveIntensity: 1.1, metalness: 0.6, roughness: 0.3 })); m.rotation.x = Math.PI / 2; rings.add(m); });

    dust = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: '#E9B486', transparent: true, opacity: 0.55 }), 70);
    dustBase = Array.from({ length: 70 }, () => [(rnd() - 0.5) * 9, rnd() * 12, -5 + rnd() * 6, 0.012 + rnd() * 0.035, rnd() * 6, 0.15 + rnd() * 0.35]); scene.add(dust);
    bits = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), metal('#E0A06A', 0.3), 90);
    bitBase = Array.from({ length: 90 }, () => { const a = rnd() * 6.28, b = (rnd() - 0.5) * 2.6; return [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b) * 0.8, 0.03 + rnd() * 0.075, 1.6 + rnd() * 2.6, rnd() * 6]; }); scene.add(bits);

    views = plan.map((s) => {
      const g = new T.Group(); scene.add(g);
      const v = { s, g, items: [] };
      const add = (o, x, y, z, i, kind) => { g.add(o); v.items.push({ o, x, y, z, i, kind }); };
      if (s.view === 'phone') {
        if (!shots[s.screen]) shots[s.screen] = tex(600, 1268, (c, w, h) => { c.scale(1, h / 1010); SHOT[s.screen](c, w, 1010); });
        const n = s.labels.length, ys = n === 1 ? [-1.5] : n === 2 ? [1.6, -1.2] : [1.6, -0.95, -1.75];
        s.labels.forEach((l, i) => add(slab(l, 1.95, 0.78, { fill: i % 2 ? '#C8864F' : SAND, ink: i % 2 ? '#fff' : INK, side: i % 2 ? '#8b4f25' : COPPER, size: 96 }), (i % 2 ? -1 : 1) * (he ? 1 : -1) * 1.24, ys[i], 0.85 + i * 0.08, i, 'label'));
      }
      if (s.view === 'compare') [s.left, s.right].forEach((c, k) => {   // left/right as read: in Hebrew the first column is on the right
        const x = (k ? 1 : -1) * (he ? -1 : 1) * 1.06, good = k === 1;
        c.items.forEach((l, i) => add(slab(l, 1.96, 0.86, { fill: good ? '#C8864F' : '#3A2A1E', ink: '#fff', side: good ? '#D9A57A' : '#5a4435', deep: 0.5, size: 78 }), x, -1.35 + i * 0.94, 0, i, 'block'));
        add(slab(c.title, 1.96, 0.86, { fill: good ? SAND : '#d8cfc4', deep: 0.5, size: 92 }), x, -1.35 + c.items.length * 0.94 + 0.1, 0, c.items.length, 'block');
      });
      if (s.view === 'card') add(slab('', 3.5, 4.1, { deep: 0.16, draw: (c, w, h) => {
        const q = c.createLinearGradient(0, 0, w, h * 0.5); q.addColorStop(0, '#D9A57A'); q.addColorStop(1, '#8b4f25'); c.fillStyle = q; c.fillRect(0, 0, w, h * 0.36);
        [[0, 90], [1, 145], [2, 200]].forEach(([i, b]) => box(c, w / 2 - 105 + i * 78, h * 0.18 + 100 - b, 54, b, 12, '#fff'));
        write(c, s.title, w / 2, h * 0.57, w - 110, h * 0.32, 128, INK); for (let i = 0; i < 3; i++) line(c, i === 2 ? w * 0.3 : 110, h * 0.79 + i * 62, i === 2 ? w * 0.4 : w - 220, '#ddd3c7', 24);
      } }), 0, 0, 0.2, 0, 'card');
      return v;
    });
    logo3 = new T.Group(); [[-0.72, 0.95], [0, 1.55], [0.72, 2.3]].forEach(([x, h]) => { const m = new T.Mesh(new T.RoundedBoxGeometry(0.46, h, 0.46, 5, 0.09), metal(COPPER, 0.22)); m.userData = { x, h }; logo3.add(m); }); scene.add(logo3);
  }

  const dummy = () => (dummy.o = dummy.o || new T.Object3D());
  const SWAP = 0.9;                                          // a transition: the phone turns once and its screen changes behind its back
  const isPhone = (s) => s && s.view === 'phone';

  function draw(t) {
    let k = plan.findIndex((s) => t < s.b); if (k < 0) k = plan.length;
    const cur = plan[k], prev = plan[k - 1], a = cur ? cur.a : endAt, p = k ? io((t - a) / SWAP) : 1;
    const hook = 1 - out(t / 1.5);                           // the opening spin
    const CY = -0.75;
    let turn = -hook * Math.PI * 2; if (k && isPhone(cur) && isPhone(prev)) turn += p * Math.PI * 2;
    const seen = isPhone(cur) ? (isPhone(prev) || !k ? 1 : back((t - a) / SWAP)) : isPhone(prev) ? 1 - io((t - a) / 0.55) : 0;
    phone.visible = seen > 0.01;
    if (phone.visible) {
      if (!isPhone(cur) || !isPhone(prev)) turn += (1 - seen) * 3.4;
      const lab = cur && cur.labels && cur.labels.length ? out((t - a) / 1.2) : 0;
      phone.scale.setScalar(Math.max(0.001, seen) * (1 - 0.07 * lab));
      phone.position.set(0, CY + Math.sin(t * 1.3) * 0.07, Math.sin(p * Math.PI) * (k ? -1.4 : 0));
      phone.rotation.set(Math.sin(t * 0.9) * 0.05 - 0.04, turn + Math.sin(t * 0.8) * 0.3 * (1 - 0.35 * lab), Math.sin(t * 0.6) * 0.035);
      const src = isPhone(cur) && (p > 0.5 || !isPhone(prev)) ? cur : isPhone(prev) ? prev : cur;
      const m = shots[src.screen]; if (screen.material.map !== m) { screen.material.map = m; screen.material.needsUpdate = true; }
    }
    views.forEach((v) => {
      const on = t >= v.s.a - 0.01 && t < v.s.b + 0.5; v.g.visible = on && v.items.length > 0; if (!v.g.visible) return;
      const go = io((t - v.s.b) / 0.5);                      // leaving: thrown outwards
      v.items.forEach(({ o, x, y, z, i, kind }) => {
        if (kind === 'label') {
          const q = back((t - v.s.a - 0.75 - i * 0.5) / 0.7); o.visible = t > v.s.a + 0.75 + i * 0.5 && go < 1;
          o.position.set(lerp(-x * 0.6, x, q) + Math.sign(x) * go * 3, CY + y + Math.sin(t * 1.5 + i * 2) * 0.05, lerp(-2.2, z, q) + go * 1.5);
          o.rotation.set(Math.sin(t + i) * 0.05, lerp(Math.sign(x) * 3.1, -Math.sign(x) * 0.16, q) + Math.sin(t * 0.9 + i) * 0.07 + go * 2, Math.sin(t * 0.8 + i * 1.7) * 0.03); o.scale.setScalar(Math.max(0.001, (1 - go) * q));
        } else if (kind === 'block') {
          const q = back((t - v.s.a - 0.5 - i * 0.4) / 0.6); o.visible = t > v.s.a + 0.5 + i * 0.4 && go < 1;
          o.position.set(x + Math.sign(x) * go * 3.4, CY + lerp(y - 2.6, y, q), z); o.rotation.set(0, -Math.sign(x) * 0.13 + Math.sin(t * 0.8) * 0.09 + (1 - clamp(q)) * 1.8 + go * 1.4, 0); o.scale.setScalar(Math.max(0.001, clamp(q) * (1 - go)));
        } else {
          const q = back((t - v.s.a - 0.3) / 0.9); o.visible = t > v.s.a + 0.3 && go < 1;
          o.position.set(0, CY + Math.sin(t * 1.2) * 0.07, z - (1 - q) * 3); o.rotation.set(Math.sin(t * 0.8) * 0.05, (1 - q) * 4 + Math.sin(t * 0.9) * 0.24 + go * 2.4, Math.sin(t * 0.7) * 0.025); o.scale.setScalar(Math.max(0.001, q * (1 - go)));
        }
      });
    });
    const e = t - endAt;
    logo3.visible = e > 0.1;
    if (logo3.visible) { logo3.position.set(0, 1.05, 0); logo3.rotation.set(0.12, (1 - out(e / 1.6)) * -4 + Math.sin(t * 0.9) * 0.32, 0); logo3.children.forEach((m, i) => { const q = Math.max(0.001, back((e - 0.15 - i * 0.18) / 0.7)); m.scale.set(1, q, 1); m.position.set(m.userData.x, (m.userData.h * q) / 2, 0); }); }
    const low = cur ? CY - 2.35 : 0.82;
    rings.position.set(0, k && !cur ? lerp(CY - 2.35, low, out(e / 0.8)) : low, 0); rings.rotation.set(0.16 + Math.sin(t * 0.7) * 0.05, 0, Math.sin(t * 0.5) * 0.05); rings.children.forEach((r, i) => r.scale.setScalar((cur ? 1 : 0.8) * (1 + 0.04 * Math.sin(t * 2 + i * 2) + 0.35 * (k ? Math.sin(clamp((t - a) / 0.8) * Math.PI) : 0))));

    const o = dummy();
    dustBase.forEach(([x, y, z, s, ph, sp], i) => { o.position.set(x + Math.sin(t * 0.6 + ph) * 0.3, ((y + sp * t) % 12) - 6, z); o.rotation.set(t * 0.5 + ph, t * 0.7, ph); o.scale.setScalar(s); o.updateMatrix(); dust.setMatrixAt(i, o.matrix); }); dust.instanceMatrix.needsUpdate = true;
    const b = (t - a - 0.25) / 1.1; bits.visible = k > 0 && b > 0 && b < 1;
    if (bits.visible) { bitBase.forEach(([x, y, z, s, sp, r], i) => { const q = out(b) * sp; o.position.set(x * q, (cur ? CY : 1.8) + y * q - b * b * 0.9, z * q); o.rotation.set(r + t * 5, r + t * 4, r); o.scale.setScalar(s * (1 - b)); o.updateMatrix(); bits.setMatrixAt(i, o.matrix); }); bits.instanceMatrix.needsUpdate = true; }

    lamp.position.set(Math.sin(t * 0.9) * 3.4, 1.5 + Math.cos(t * 0.7) * 1.5, 2.8);
    const push = k ? Math.sin(clamp((t - a) / 0.9) * Math.PI) * 0.7 : hook * 2.2;
    cam.position.set(Math.sin(t * 0.45) * 0.35, 0.25 + Math.sin(t * 0.35) * 0.18, 14.6 + push - 0.05 * Math.min(6, t - a)); cam.lookAt(0, 0, 0);
    R.render(scene, cam);
  }

  const init = window.init;
  window.init = () => { init(); build(); };
  window.extra = draw;
})();
