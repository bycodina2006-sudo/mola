// Mola Construccions (prova): una casa en 3D que es construeix mentre baixes (o3d.js, fet a eines/escena.js).
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = innerWidth < 800;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - t, 3);
const range = (p, a, b) => clamp((p - a) / (b - a));

// Progrés d'una secció alta: 0 quan el seu sostre toca dalt, 1 quan el seu final toca baix.
const progress = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };

/* ---------- 1. Portada: entrar per la O ---------- */
function hero(sec) {
  const svg = sec.querySelector('.window'), all = svg.querySelector('.m-all'), cover = svg.querySelector('.m-cover');
  const word = svg.querySelector('.m-word'), text = svg.querySelector('.m-text');
  const copy = sec.querySelector('.hero-copy'), hint = sec.querySelector('.hint'), cota = sec.querySelector('.cota'), alt = sec.querySelector('.alt');
  let ox = 0, oy = 0, base = 1;
  const fit = () => {
    const W = innerWidth, H = innerHeight;
    for (const r of [all, cover]) { r.setAttribute('width', W); r.setAttribute('height', H); }
    text.setAttribute('x', 0); text.setAttribute('y', 0);
    const b = text.getBBox(); base = (W * (small ? .9 : .82)) / b.width;
    // centre de la O (segona lletra), per fer el zoom a través del seu forat
    const e = text.getExtentOfChar(1); ox = e.x + e.width / 2; oy = e.y + e.height / 2;
    dispatchEvent(new Event('scroll'));
  };
  document.fonts.ready.then(fit); fit(); addEventListener('resize', fit);
  return p => {
    const z = ease(range(p, .02, .55));
    const W = innerWidth, H = innerHeight, s = base * (1 + z * z * 60);
    // a l'inici la paraula és al centre; després el forat de la O va cap al centre i creix
    const cxp = W / 2 - ox * s * z, cyp = H / 2 - oy * s * z;
    word.setAttribute('transform', `translate(${cxp},${cyp}) scale(${s})`);
    svg.style.opacity = z > .97 ? 0 : 1;
    const c = ease(range(p, .58, .78));
    copy.style.opacity = c; copy.style.transform = `translateY(${(1 - c) * 24}px)`;
    hint.style.opacity = 1 - range(p, 0, .08);
    cota.style.opacity = range(p, .55, .7);
  };
}

/* ---------- 2. L'obra puja ---------- */
const FASES = [
  ['El solar.', 'Mirem el terreny, els permisos i el pressupost abans de moure una sola pedra.'],
  ['Fonaments.', 'Excavació i formigó. El que no es veu és el que aguanta la casa cent anys.'],
  ['Estructura.', 'Pilars i forjats planta a planta, amb un cap d\'obra que hi és cada dia.'],
  ['Façana.', 'Tancaments, aïllament i finestres: el moment en què l\'obra ja sembla casa.'],
  ['Claus en mà.', 'Repassem cada detall amb tu i et donem les claus el dia que vam dir.'],
];
function build(sec) {
  const pl = sec.querySelector('.pl'), t = sec.querySelector('.step-t'), d = sec.querySelector('.step-p');
  const lis = [...sec.querySelectorAll('.steps li')], line = sec.querySelector('.plan-l');
  let cur = -1;
  return p => {
    pl.textContent = Math.min(100, Math.round(p * 101));
    line.style.strokeDashoffset = 390 * (1 - p);
    const f = Math.min(4, Math.floor(p * 5));
    if (f !== cur) {
      cur = f; lis.forEach((li, i) => li.classList.toggle('on', i <= f));
      // canvi de text amb desenfocament (catàleg de transicions)
      t.animate([{ filter: 'blur(6px)', opacity: 0, transform: 'translateY(10px)' }, { filter: 'blur(0)', opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
      d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, delay: 70, fill: 'backwards' });
      t.textContent = FASES[f][0]; d.textContent = FASES[f][1];
    }
  };
}

/* ---------- 3. Titular maó a maó ---------- */
function bricks(h) {
  const rows = 6, els = [];
  for (let i = 0; i < rows; i++) {
    const r = document.createElement('span'); r.className = 'row'; r.setAttribute('aria-hidden', 'true'); r.textContent = h.dataset.text;
    // cada filada és una franja horitzontal de la lletra; la de baix cau primer
    r.style.setProperty('--t', `${(i / rows) * 100}%`); r.style.setProperty('--b', `${((rows - 1 - i) / rows) * 100}%`);
    h.append(r); els.unshift(r);
  }
  return () => {
    const r = h.getBoundingClientRect(), p = clamp((innerHeight * .95 - r.top) / (innerHeight * .55));
    els.forEach((e, i) => e.style.setProperty('--p', ease(range(p, i / rows * .8, i / rows * .8 + .3))));
  };
}

/* ---------- 3b. Carretera: els serveis passen de costat i s'aturen a cada un ---------- */
function road(sec) {
  const tr = sec.querySelector('.track'), bar = sec.querySelector('.km'), n = sec.querySelector('.km-n');
  const cards = tr.children.length;
  return p => {
    // escala amb repòs: a cada targeta hi ha un tram on no es mou
    const seg = p * (cards - 1), i = Math.floor(seg), f = seg - i;
    const hold = .35, mv = f < hold ? 0 : ease((f - hold) / (1 - hold));
    const pos = Math.min(cards - 1, i + mv);
    const step = tr.children[1].offsetLeft - tr.children[0].offsetLeft;
    tr.style.transform = `translate3d(${-pos * step}px,0,0)`;
    bar.style.setProperty('--k', pos / (cards - 1)); n.textContent = Math.round(pos) + 1;
  };
}

/* ---------- 5. Tires que cauen ---------- */
function strips(box) {
  const figs = [...box.children];
  return () => {
    const r = box.getBoundingClientRect(), p = clamp((innerHeight - r.top) / (innerHeight * .9));
    figs.forEach((f, i) => f.style.setProperty('--p', ease(range(p, i * .09, i * .09 + .5))));
  };
}

/* ---------- 6. Pressupost: el missatge s'escriu sol ---------- */
function calc(form) {
  const st = { tipus: 'una reforma de cuina', quan: 'tan aviat com es pugui' }, m2 = form.querySelector('#m2'), m2n = form.querySelector('.m2-n');
  const out = form.querySelector('.msg-txt'), wa = form.querySelector('.wa');
  const tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const write = () => {
    const txt = `Hola! Voldria ${st.tipus} d'uns ${m2.value} m², ${st.quan}. Quan podríeu venir a veure-ho?`;
    out.textContent = txt; m2n.textContent = m2.value;
    // prova: sense número, WhatsApp demana a qui enviar-ho (a la web real, el del client)
    wa.href = 'https://wa.me/?text=' + encodeURIComponent(txt);
  };
  form.querySelectorAll('.chips').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    g.querySelectorAll('button').forEach(x => { x.setAttribute('aria-pressed', x === b); x.querySelector('svg')?.remove(); });
    b.insertAdjacentHTML('afterbegin', tick);
    st[g.dataset.k] = b.dataset.v; write();
    if (navigator.vibrate) navigator.vibrate(8);
  }));
  form.querySelectorAll('[aria-pressed=true]').forEach(b => b.insertAdjacentHTML('afterbegin', tick));
  m2.addEventListener('input', write); write();
}

/* ---------- El vídeo de l'obra: un fotograma per cada punt de l'scroll ---------- */
function frames(canvas, small, redraw) {
  const N = 151, ctx = canvas.getContext('2d'), img = []; let want = 0;
  for (let i = 0; i < N; i++) { const im = new Image(); im.decoding = 'async'; im.onload = redraw; im.src = `v/${String(i).padStart(3, '0')}.webp?v=2`; img.push(im); }
  document.querySelector('.cota').style.display = 'none';
  const draw = () => {
    let i = want; while (i > 0 && !img[i].complete) i--; // si encara no ha arribat, el més proper d'abans
    const im = img[i]; if (!im.naturalWidth) return;
    const w = canvas.width, h = canvas.height, tall = h > w; // mòbil dret: vídeo a dalt i menys retallat, text a sota
    const s = Math.max(w / im.naturalWidth, (tall ? .56 : 1) * h / im.naturalHeight);
    if (tall) { ctx.fillStyle = '#141617'; ctx.fillRect(0, 0, w, h); }
    ctx.drawImage(im, (w - im.naturalWidth * s) * .6,
      tall ? h * .08 : (h - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s);
    if (tall) { const b = h * .08 + im.naturalHeight * s, g = ctx.createLinearGradient(0, b - h * .14, 0, b); // sense tall dur a sota
      g.addColorStop(0, 'rgba(20,22,23,0)'); g.addColorStop(1, '#141617'); ctx.fillStyle = g; ctx.fillRect(0, b - h * .14, w, h * .14 + 1); }
  };
  return {
    set(P) { want = Math.round(clamp((P - .5) / .48) * (N - 1)); draw(); return 0; },
    size() { const d = Math.min(devicePixelRatio, 2); canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d; draw(); },
    meter() {},
  };
}

/* ---------- Muntatge i bucle ---------- */
const top = document.querySelector('.top');
calc(document.querySelector('.calc-form'));
const movie = document.querySelector('.movie'), canvas = movie.querySelector('.scene');
// la pel·lícula fa 700svh: portada fins a 200, text de portada fins a 300, l'obra de 300 a 600
const parts = P => { const s = P * 6; return { hero: s / 2, gap: range(s, 2.45, 2.85), show: range(s, 2.85, 3.1), build: range(s, 3, 6) }; };
const sideOn = movie.querySelectorAll('.build-copy, .shade.side, .plan'), heroOff = movie.querySelectorAll('.hero-copy, .cota');
let scene = null, alt = movie.querySelector('.alt');
// per defecte, el vídeo d'IA (fotogrames a v/); amb ?3d, la casa 3D d'abans
(location.search.includes('3d') ? import('./o3d.js?v=7') : Promise.resolve({ film: frames })).then(m => { scene = m.film(canvas, small, () => ask()); new ResizeObserver(() => { scene.size(); ask(); }).observe(canvas); ask(); });
const show = P => {
  if (!scene) return;
  const t0 = performance.now(), y = scene.set(P); scene.meter(performance.now() - t0);
  alt.textContent = y.toFixed(1).replace('.', ',');
};
if (!reduce) {
  const jobs = [], heroFn = hero(movie), buildFn = build(movie);
  let shown = -1, want = 0, last = 0;
  // l'scroll mou la càmera amb una mica de retard, com una grua: mai a salts
  jobs.push({ el: movie, run: t => {
    want = progress(movie); const p = parts(want);
    heroFn(Math.min(p.hero, 1)); buildFn(p.build);
    const fade = (e, o) => { e.style.opacity = o; e.style.visibility = o < .01 ? 'hidden' : ''; };
    heroOff.forEach(e => fade(e, +e.style.opacity * (1 - p.gap))); sideOn.forEach(e => fade(e, p.show));
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    shown = shown < 0 ? want : shown + (want - shown) * (1 - Math.exp(-dt * 7));
    if (Math.abs(want - shown) < 1e-5) shown = want; else ask();
    show(shown);
  } });
  const road$ = document.querySelector('.road'), roadFn = road(road$);
  jobs.push({ el: road$, run: () => roadFn(progress(road$)) });
  const h = document.querySelector('.bricks'), bf = bricks(h); jobs.push({ el: h, run: bf });
  const s = document.querySelector('.strips'), sf = strips(s); jobs.push({ el: s, run: sf });

  // només treballen les seccions visibles
  let queued = false;
  const vis = new Set(); const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); ask(); }, { rootMargin: '20% 0px' });
  jobs.forEach(j => io.observe(j.el));
  const frame = t => { queued = false; for (const j of jobs) if (vis.has(j.el)) j.run(t); top.classList.toggle('solid', scrollY > innerHeight * 5.5); };
  var ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
  ask();
} else {
  var ask = () => show(1);
  top.classList.add('solid');
}
