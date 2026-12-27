(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.documentElement.classList.add('js');

  /* Mobiles Menü */
  const btn = $('.menu-btn');
  const nav = $('#nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
  };
  btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); }
  });

  /* Videos mit data-motion laufen nur ohne reduzierte Bewegung */
  const syncVideos = () => $$('video[data-motion]').forEach((v) => {
    if (reduced.matches) v.pause(); else v.play().catch(() => {});
  });
  syncVideos();
  reduced.addEventListener('change', syncVideos);

  /* Glut im Hero */
  const canvas = $('.embers');
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, raf = 0, last = 0, visible = false, sparks = [];
  const spark = (anywhere) => ({
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : h + 10,
    r: 0.8 + Math.random() * 2,
    v: 25 + Math.random() * 55,
    p: Math.random() * 6.28,
    c: Math.random() < 0.4 ? '246,183,60' : '255,122,0'
  });
  const resize = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * d; canvas.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    sparks = Array.from({ length: w < 768 ? 22 : 45 }, () => spark(true));
  };
  const frame = (t) => {
    const dt = Math.min((t - last) / 1000, 0.05);
    last = t;
    ctx.clearRect(0, 0, w, h);
    sparks.forEach((s, i) => {
      s.y -= s.v * dt;
      s.x += Math.sin(t / 900 + s.p) * 14 * dt;
      if (s.y < -10) s = sparks[i] = spark(false);
      const a = Math.min(1, Math.max(0, s.y / h)) * (0.6 + 0.4 * Math.sin(t / 180 + s.p));
      ctx.fillStyle = `rgba(${s.c},${a * 0.22})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 3, 0, 6.29); ctx.fill();
      ctx.fillStyle = `rgba(${s.c},${a})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.29); ctx.fill();
    });
    raf = requestAnimationFrame(frame);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (visible && !reduced.matches) {
      if (!w) resize();
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  reduced.addEventListener('change', run);

  /* Formular: Prüfung im Browser, Versand über Netlify Forms */
  const form = $('#formular');
  const f = form.elements;
  const status = $('#status');
  const today = () => {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  };
  f.datum.min = today();
  const submit = $('[type=submit]', form);
  form.noValidate = true; // eigene Fehlermeldungen; ohne JavaScript prüft der Browser

  const rules = {
    name: (v) => v ? '' : 'Bitte geben Sie Ihren Namen ein.',
    kontakt: (v) => {
      if (!v) return 'Bitte geben Sie eine Telefonnummer oder E-Mail-Adresse ein.';
      const mail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      const tel = /^[+\d\s()\/.-]+$/.test(v) && v.replace(/\D/g, '').length >= 6;
      if (mail || tel) return '';
      return v.includes('@') ? 'Bitte prüfen Sie die E-Mail-Adresse, z. B. name@beispiel.de.' : 'Bitte prüfen Sie die Telefonnummer oder E-Mail-Adresse.';
    },
    datum: (v, el) => el.validity.badInput ? 'Bitte geben Sie ein vollständiges, gültiges Datum ein.'
      : !v ? 'Bitte wählen Sie ein Datum.'
      : v < today() ? 'Das Datum darf nicht in der Vergangenheit liegen.' : '',
    personen: (v, el) => (!v && !el.validity.badInput) || (/^\d+$/.test(v) && Number(v) >= 1) ? '' : 'Bitte geben Sie eine ganze Zahl ab 1 ein.'
  };
  const mehr = $('#mehr');
  const check = (name) => {
    const el = f[name];
    const msg = rules[name](el.value.trim(), el);
    const err = $(`#${name}-err`);
    err.textContent = msg;
    err.hidden = !msg;
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    return !msg;
  };
  Object.keys(rules).forEach((name) => {
    const el = f[name];
    el.addEventListener('blur', () => { if (el.value) check(name); });
    ['input', 'change'].forEach((ev) => el.addEventListener(ev, () => {
      if (el.hasAttribute('aria-invalid')) check(name);
    }));
  });
  let started = false;
  const track = (...args) => window.spiessTrack?.(...args);
  form.addEventListener('input', () => {
    status.textContent = '';
    if (!started) { started = true; track('anfrage_start'); }
  });

  const showStatus = (title, text, error = false) => {
    status.classList.toggle('status-fehler', error);
    const strong = document.createElement('strong');
    strong.textContent = title;
    status.replaceChildren(strong, text);
    status.focus();
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';
    const bad = Object.keys(rules).filter((name) => !check(name));
    if (bad.length) {
      // erstes fehlerhaftes Feld in Formularreihenfolge
      if (mehr.contains(f[bad[0]])) mehr.open = true;
      f[bad[0]].focus();
      return;
    }
    if (submit.disabled) return;
    // Ist der Kontakt eine E-Mail-Adresse, antwortet man in der Benachrichtigung direkt an den Kunden
    const kontakt = f.kontakt.value.trim();
    f.email.value = kontakt.includes('@') ? kontakt : '';
    const daten = new URLSearchParams(new FormData(form));
    if (!f.email.value) daten.delete('email');
    submit.disabled = true;
    submit.textContent = 'Wird gesendet …';
    try {
      const antwort = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: daten.toString()
      });
      if (!antwort.ok) throw new Error(String(antwort.status));
      track('generate_lead', { paket: f.paket.value || 'keine Angabe', anlass: f.anlass.value || 'keine Angabe' });
      form.reset();
      mehr.open = false;
      showStatus('Vielen Dank! Ihre Anfrage ist bei uns eingegangen.', 'Wir melden uns bei Ihnen.');
    } catch {
      showStatus('Ihre Anfrage konnte nicht gesendet werden.', 'Bitte versuchen Sie es noch einmal oder rufen Sie uns an: 0179 4798596', true);
    } finally {
      submit.disabled = false;
      submit.textContent = 'Anfrage absenden';
    }
  });

  /* Paket und Anlass vorauswählen */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-paket],[data-anlass]');
    if (!a) return;
    if (a.dataset.paket) { f.paket.value = a.dataset.paket; }
    if (a.dataset.anlass) { f.anlass.value = a.dataset.anlass; mehr.open = true; }
    status.textContent = '';
  });
})();
