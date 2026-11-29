const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const menu = document.querySelector('.menu');
const toggle = document.querySelector('.menu-toggle');
const links = document.querySelectorAll('.menu ul a');

if (toggle && menu) {
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  links.forEach((a) =>
    a.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    })
  );
}

/* ---------- Reveal gradual ---------- */
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
);

document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* ---------- Scrollspy ---------- */
const spyLinks = [...document.querySelectorAll('.menu ul a[href^="#"]')];
const spyMap = new Map(spyLinks.map((a) => [a.getAttribute('href').slice(1), a]));

const spy = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      const link = spyMap.get(e.target.id);
      if (!link) return;
      if (e.isIntersecting) {
        spyLinks.forEach((a) => a.classList.remove('active'));
        link.classList.add('active');
      }
    }),
  { rootMargin: '-40% 0px -55% 0px' }
);

['plataformas', 'ecossistema', 'contato'].forEach((id) => {
  const el = document.getElementById(id);
  if (el) spy.observe(el);
});

/* ---------- Contadores ---------- */
const fmt = (v, suffix) => `${Math.round(v)}${suffix}`;

const cio = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      cio.unobserve(el);
      const target = Number(el.dataset.count || 0);
      const suffix = el.dataset.suffix || '';
      if (reduceMotion || !target) {
        el.textContent = fmt(target, suffix);
        return;
      }
      const dur = 1400;
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(target * ease, suffix);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }),
  { threshold: 0.6 }
);

document.querySelectorAll('[data-count]').forEach((el) => cio.observe(el));

/* ---------- Loop de rolagem: progresso + parallax + topo ---------- */
const progressFill = document.getElementById('progress-fill');
const topoBtn = document.getElementById('topo-btn');
const hero = document.querySelector('.hero');
const heroShot = document.querySelector('.hero-sistema');
const parallaxEls = [...document.querySelectorAll('[data-parallax]')];
let lastY = scrollY;
let ticking = false;

const onScrollFrame = () => {
  ticking = false;
  const y = scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;

  if (progressFill) progressFill.parentElement.style.setProperty('--p', max > 0 ? y / max : 0);
  if (menu) {
    menu.classList.toggle('scrolled', y > 8);
    if (!reduceMotion && y > 320 && y > lastY + 4) menu.classList.add('hidden');
    else if (y < lastY - 4 || y < 320) menu.classList.remove('hidden');
  }
  if (topoBtn) topoBtn.classList.toggle('show', y > 700);

  if (!reduceMotion) {
    if (hero && y < innerHeight) {
      hero.style.opacity = Math.max(1 - y / (innerHeight * 0.75), 0);
      hero.style.translate = `0 ${y * 0.12}px`;
    }
    parallaxEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      const center = r.top + r.height / 2 - innerHeight / 2;
      el.style.translate = `0 ${(-center * Number(el.dataset.parallax || 0.08)).toFixed(1)}px`;
    });
  }
  lastY = y;
};

addEventListener('scroll', () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(onScrollFrame);
  }
}, { passive: true });
onScrollFrame();

if (topoBtn) topoBtn.addEventListener('click', () => scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

/* ---------- Tilt 3D no dashboard ---------- */
const tiltHost = document.querySelector('[data-tilt]');
const tiltShot = tiltHost ? tiltHost.querySelector('.sys-shot') : null;

if (tiltHost && tiltShot && !reduceMotion && matchMedia('(pointer: fine)').matches) {
  tiltHost.addEventListener('mousemove', (e) => {
    const r = tiltHost.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    tiltShot.style.setProperty('--ry', `${(px * 7).toFixed(2)}deg`);
    tiltShot.style.setProperty('--rx', `${(-py * 7).toFixed(2)}deg`);
    tiltShot.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`);
    tiltShot.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`);
    tiltShot.style.setProperty('--glare', '1');
  });
  tiltHost.addEventListener('mouseleave', () => {
    tiltShot.style.setProperty('--rx', '0deg');
    tiltShot.style.setProperty('--ry', '0deg');
    tiltShot.style.setProperty('--glare', '0');
  });
}

const ano = document.getElementById('ano');
if (ano) ano.textContent = String(new Date().getFullYear());
