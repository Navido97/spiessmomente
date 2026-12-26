/* Google Analytics 4 mit Einwilligung (Consent Mode v2).
   Solange measurementId leer ist, wird nichts geladen und kein Banner gezeigt.
   Auch mit ID wird Google erst nach Zustimmung kontaktiert. */
(() => {
  'use strict';
  const CONFIG = {
    measurementId: '',   // GA4-Mess-ID eintragen, z. B. 'G-XXXXXXXXXX'
    demo: true           // auf false setzen, sobald das Formular wirklich versendet
  };

  // Global verfügbar, damit main.js immer gefahrlos aufrufen kann
  window.spiessTrack = () => {};
  if (!/^G-[A-Z0-9]+$/.test(CONFIG.measurementId)) return;

  const KEY = 'spiess-einwilligung';
  const MAX_AGE = 180 * 24 * 60 * 60 * 1000; // nach etwa 6 Monaten erneut fragen
  let loaded = false;

  const read = () => {
    try {
      const c = JSON.parse(localStorage.getItem(KEY));
      return c && Date.now() - c.zeit < MAX_AGE ? c : null;
    } catch { return null; }
  };
  const write = (c) => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* Speicher gesperrt */ } };

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  const signals = (c) => {
    const ads = c.werbung ? 'granted' : 'denied';
    return { analytics_storage: c.statistik ? 'granted' : 'denied', ad_storage: ads, ad_user_data: ads, ad_personalization: ads };
  };

  const load = (c) => {
    if (loaded || !c.statistik) return;
    loaded = true;
    gtag('consent', 'default', signals({}));
    gtag('consent', 'update', signals(c));
    gtag('js', new Date());
    gtag('config', CONFIG.measurementId, {
      allow_google_signals: c.werbung,
      allow_ad_personalization_signals: c.werbung
    });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + CONFIG.measurementId;
    document.head.append(s);
  };

  // Nur nach Einwilligung, niemals Name, E-Mail, Telefon, Ort oder Nachricht übergeben
  window.spiessTrack = (name, params = {}) => {
    if (!loaded) return;
    if (name === 'generate_lead' && CONFIG.demo) name = 'demo_anfrage';
    gtag('event', name, params);
  };

  const clearCookies = () => {
    const parts = location.hostname.split('.');
    const domains = ['', ...parts.map((_, i) => '; domain=.' + parts.slice(i).join('.'))];
    document.cookie.split('; ').map((c) => c.split('=')[0]).filter((n) => /^_(ga|gcl)/.test(n))
      .forEach((n) => domains.forEach((d) => { document.cookie = `${n}=; max-age=0; path=/${d}`; }));
  };

  /* Banner */
  const box = document.createElement('section');
  box.className = 'consent';
  box.setAttribute('aria-labelledby', 'consent-titel');
  box.hidden = true;
  box.innerHTML = `
    <h2 id="consent-titel" tabindex="-1">Dürfen wir mitzählen?</h2>
    <p>Mit Ihrer Einwilligung messen wir mit Google Analytics, wie Besucher zu uns finden und ob unsere Werbung wirkt. Sie können das jederzeit im Seitenfuß ändern. <a href="datenschutz.html">Mehr im Datenschutz</a></p>
    <div class="consent-wahl">
      <label><input type="checkbox" name="statistik"> Statistik</label>
      <label><input type="checkbox" name="werbung"> Werbemessung (Google Ads)</label>
    </div>
    <div class="consent-btns">
      <button type="button" class="btn btn-line" data-c="nein">Ablehnen</button>
      <button type="button" class="btn btn-line" data-c="alle">Alle akzeptieren</button>
      <button type="button" class="consent-auswahl" data-c="auswahl">Auswahl speichern</button>
    </div>`;
  const skip = document.querySelector('.skip');
  if (skip) skip.after(box); else document.body.prepend(box);
  const stat = box.querySelector('[name=statistik]');
  const ads = box.querySelector('[name=werbung]');
  // Werbemessung läuft über Google Analytics und setzt Statistik voraus
  ads.addEventListener('change', () => { if (ads.checked) stat.checked = true; });
  stat.addEventListener('change', () => { if (!stat.checked) ads.checked = false; });

  let opener = null;
  const save = (c) => {
    const before = read();
    write({ ...c, zeit: Date.now() });
    box.hidden = true;
    if (opener) { opener.focus(); opener = null; }
    const changed = loaded && before && (before.statistik !== c.statistik || before.werbung !== c.werbung);
    if (changed) {
      gtag('consent', 'update', signals(c));
      if (!c.statistik || !c.werbung) clearCookies();
      location.reload();
      return;
    }
    load(c);
  };
  box.addEventListener('click', (e) => {
    const c = e.target.dataset.c;
    if (c === 'nein') save({ statistik: false, werbung: false });
    if (c === 'alle') save({ statistik: true, werbung: true });
    if (c === 'auswahl') save({ statistik: stat.checked, werbung: ads.checked });
  });
  document.querySelectorAll('[data-consent-open]').forEach((b) => {
    b.hidden = false;
    b.addEventListener('click', () => {
      const c = read() || {};
      stat.checked = !!c.statistik;
      ads.checked = !!c.werbung;
      opener = b;
      box.hidden = false;
      box.querySelector('h2').focus();
    });
  });

  const c = read();
  if (c) load(c); else box.hidden = false;

  /* Kontakt-Klicks auf allen Seiten */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const h = a.getAttribute('href');
    if (h.startsWith('tel:')) window.spiessTrack('anruf_klick');
    else if (h.startsWith('mailto:')) window.spiessTrack('email_klick');
    else if (a.dataset.paket) window.spiessTrack('paket_auswahl', { paket: a.dataset.paket });
  });
})();
