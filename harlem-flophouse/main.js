/* The Harlem Flophouse: motion and the two live pieces (arrival check, Harlem clock). No dependencies. */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = () => window.matchMedia('(max-width: 760px)').matches;
  const narrow = () => window.matchMedia('(max-width: 900px)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- entrances: staggered per section, once ---------- */
  const reveals = [...document.querySelectorAll('.reveal')];
  const groups = new Map();
  reveals.forEach((el) => {
    const host = el.closest('section, footer') || document.body;
    const i = groups.get(host) || 0;
    groups.set(host, i + 1);
    el.style.setProperty('--d', `${Math.min(i, 6) * 80}ms`);
  });
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
    // rows and cards entering together should not wait on each other's delays forever
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- hero reel: the strip passes through the sentence as you scroll ---------- */
  const hero = document.querySelector('.hero');
  const track = document.querySelector('[data-reel]');
  const frames = track ? [...track.children] : [];
  let phoneStep = 1;
  let phoneTimer = null;

  function frameStep() {
    const f = frames[0];
    if (!f) return 0;
    return f.getBoundingClientRect().height + parseFloat(getComputedStyle(f).marginBottom);
  }

  function heroScroll() {
    if (!hero || !track || narrow()) return;
    const r = hero.getBoundingClientRect();
    const run = hero.offsetHeight - window.innerHeight;
    const p = clamp(-r.top / run, 0, 1);
    track.style.transform = `translate3d(0, ${-p * 3 * frameStep()}px, 0)`;
  }

  function phoneReel() {
    clearInterval(phoneTimer);
    if (!track) return;
    if (!narrow()) { track.style.transition = ''; return; }
    track.style.transition = 'transform 900ms cubic-bezier(.2,.7,.2,1)';
    const show = () => { track.style.transform = `translate3d(0, ${-phoneStep * frameStep()}px, 0)`; };
    show();
    if (reduce) return;
    phoneTimer = setInterval(() => {
      if (document.hidden) return;
      phoneStep = (phoneStep + 1) % frames.length;
      show();
    }, 2800);
  }

  /* ---------- rooms: slow drift of each close-up; last photo settles in ---------- */
  const roomBgs = [...document.querySelectorAll('.room__bg')];
  const stayImg = document.querySelector('.stay__img');

  function drift() {
    if (reduce || phone()) return;
    const vh = window.innerHeight;
    roomBgs.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = (r.top + r.height / 2 - vh / 2) / vh; // -1..1 around centre
      img.style.setProperty('--py', `${(p * -5).toFixed(2)}%`);
    });
    if (stayImg) {
      const r = stayImg.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const p = clamp(1 - r.top / vh, 0, 1);
        stayImg.style.setProperty('--zoom', (1.12 - p * 0.1).toFixed(4));
      }
    }
  }

  /* ---------- bar: steps out of the way going down, returns going up ---------- */
  const bar = document.querySelector('.bar');
  let lastY = window.scrollY;
  function barScroll() {
    const y = window.scrollY;
    if (bar) bar.classList.toggle('is-hidden', y > lastY && y > window.innerHeight * 0.9);
    lastY = y;
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { heroScroll(); drift(); barScroll(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', () => { heroScroll(); phoneReel(); drift(); });
  heroScroll(); phoneReel(); drift();

  /* ---------- the film loop plays only while it is on screen ---------- */
  const film = document.querySelector('.story__film video');
  if (film) {
    if (reduce) { film.removeAttribute('autoplay'); film.pause(); }
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting) film.play().catch(() => {});
        else film.pause();
      }, { threshold: 0.2 }).observe(film);
    }
  }

  /* ---------- the house in one frame ---------- */
  const stack = document.querySelector('[data-cycle]');
  if (stack) {
    const imgs = [...stack.querySelectorAll('img')];
    const cap = document.querySelector('[data-caption]');
    let i = 0;
    let visible = false;
    const go = (n) => {
      imgs[i].classList.remove('is-on');
      i = (n + imgs.length) % imgs.length;
      imgs[i].classList.add('is-on');
      if (cap) cap.textContent = imgs[i].dataset.cap;
    };
    stack.addEventListener('click', () => go(i + 1));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stack);
    }
    if (!reduce) setInterval(() => { if (visible && !document.hidden) go(i + 1); }, 3000);
  }

  /* ---------- live: will I make check-in? ---------- */
  const fmt = (mins) => {
    const m = ((Math.round(mins) % 1440) + 1440) % 1440;
    let h = Math.floor(m / 60);
    const mm = String(m % 60).padStart(2, '0');
    const ap = h >= 12 ? 'pm' : 'am';
    h = h % 12 || 12;
    return `${h}:${mm}${ap}`;
  };
  // rough door-to-door minutes after arrival: getting out of the terminal plus the ride up to 123rd Street
  const ROUTES = {
    jfk: { mins: 90, airport: true },
    lga: { mins: 60, airport: true },
    ewr: { mins: 95, airport: true },
    penn: { mins: 35, airport: false },
    pabt: { mins: 35, airport: false },
  };
  const form = document.querySelector('[data-arrive]');
  if (form) {
    const out = form.querySelector('output');
    const update = () => {
      const route = ROUTES[form.from.value];
      const [hh, mm] = (form.time.value || '18:30').split(':').map(Number);
      const t = hh * 60 + mm;
      const at = t + route.mins;
      let msg;
      let late = false;
      if (route.airport && (t >= 21 * 60 || t < 4 * 60)) {
        msg = `Landing at ${fmt(t)} cuts it too close to our 11pm cut-off. Book your first night near the airport and come up to Harlem in the morning.`;
        late = true;
      } else if (at >= 23 * 60 || at < 4 * 60 + route.mins) {
        msg = `You’d reach the door around ${fmt(at)}, after our latest check-in at 11pm. An earlier arrival works best.`;
        late = true;
      } else if (at < 9 * 60) {
        msg = `You’d be here around ${fmt(at)}. The door opens for bags at 9am and your room is ready at 3pm.`;
      } else if (at < 15 * 60) {
        msg = `Around ${fmt(at)}. Drop your bags, go and see Harlem; your room is ready at 3pm, and we email if it’s sooner.`;
      } else {
        msg = `You’d reach the door around ${fmt(at)}. Check-in is open until 11pm, so you’re fine.`;
      }
      out.textContent = msg;
      out.classList.toggle('is-late', late);
      out.classList.remove('is-swap'); void out.offsetWidth; out.classList.add('is-swap');
    };
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    form.addEventListener('submit', (e) => e.preventDefault());
    update();
  }

  /* ---------- live: what time is it on 123rd Street? ---------- */
  const now = document.querySelector('[data-now]');
  if (now) {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
    const tick = () => {
      const p = Object.fromEntries(parts.formatToParts(new Date()).map((x) => [x.type, x.value]));
      const m = Number(p.hour) * 60 + Number(p.minute);
      const t = fmt(m);
      const left = 23 * 60 - m;
      if (m < 9 * 60) now.textContent = `It’s ${t} in Harlem. Bags are welcome from 9am.`;
      else if (m < 15 * 60) now.textContent = `It’s ${t} in Harlem. Drop your bags now; rooms open at 3pm.`;
      else if (m < 23 * 60) now.textContent = `It’s ${t} in Harlem. Check-in is open for another ${Math.floor(left / 60)}h ${String(left % 60).padStart(2, '0')}m.`;
      else now.textContent = `It’s ${t} in Harlem. Check-in has closed for tonight; bags from 9am.`;
    };
    tick();
    setInterval(tick, 30000);
  }
})();
