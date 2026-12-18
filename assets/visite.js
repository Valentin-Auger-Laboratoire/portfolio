/* Statistiques de visite anonymes (sans cookie) et message d'accueil des liens personnalisés (?r=code).
   Les signaux partent vers un service Cloudflare ; aucune donnée n'est stockée sur l'appareil,
   à part la session en cours (sessionStorage) pour garder le code ?r= d'une page à l'autre. */
(function () {
  'use strict';
  var API = 'https://portfolio.valentin-auger.workers.dev/v';
  var BASE = '/portfolio';

  function get(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } }
  function set(store, k, v) { try { window[store].setItem(k, v); } catch (e) {} }

  // Mes propres visites (appareil marqué depuis /admin) et navigateurs automatisés : rien n'est envoyé
  if (get('localStorage', 'pf_moi') === '1') return;
  if (navigator.webdriver || /bot|crawl|spider|headless|lighthouse|preview/i.test(navigator.userAgent)) return;

  // Page : /, /demos/drone/, /outils/irm/…
  var path = location.pathname;
  if (path.indexOf(BASE + '/') === 0) path = path.slice(BASE.length);
  path = path.replace(/index\.html$/, '') || '/';

  // Code du lien personnalisé (?r=…), gardé pour toute la session puis retiré de la barre d'adresse
  var url = new URL(location.href);
  var r = (url.searchParams.get('r') || '').trim().toLowerCase();
  if (url.searchParams.has('r')) {
    if (/^[a-z0-9][a-z0-9_-]{0,39}$/.test(r)) set('sessionStorage', 'pf_r', r);
    url.searchParams.delete('r');
    try { history.replaceState(history.state, '', url.pathname + url.search + url.hash); } catch (e) {}
  }
  var code = get('sessionStorage', 'pf_r') || '';

  // Origine de la visite : site précédent et paramètres utm, notés à l'arrivée
  var origine = get('sessionStorage', 'pf_o');
  if (origine === null) {
    var ref = document.referrer || '';
    origine = ref && ref.indexOf(location.origin + BASE + '/') !== 0 ? ref : '';
    set('sessionStorage', 'pf_o', origine);
  }
  var utm = get('sessionStorage', 'pf_u');
  if (utm === null) {
    utm = ['utm_source', 'utm_medium', 'utm_campaign'].map(function (k) { return url.searchParams.get(k) || ''; })
      .join('/').replace(/\/+$/, '');
    set('sessionStorage', 'pf_u', utm);
  }

  var pv = Math.random().toString(36).slice(2, 12);

  function send(type, label) {
    var body = JSON.stringify({
      t: type, p: path, l: label || '', id: pv, r: code, o: origine, u: utm,
      lg: navigator.language || '', sl: document.documentElement.lang || '',
      s: screen.width + 'x' + screen.height, tp: navigator.maxTouchPoints || 0
    });
    if (type !== 'view' && navigator.sendBeacon) {
      try { if (navigator.sendBeacon(API, new Blob([body], { type: 'text/plain' }))) return null; } catch (e) {}
    }
    try {
      return fetch(API, { method: 'POST', body: body, keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'text/plain' } })
        .then(function (res) { return res.ok ? res.json() : null; })
        .catch(function () { return null; });
    } catch (e) { return null; }
  }

  // ----- Message d'accueil (page d'accueil, liens personnalisés) -----
  function accueil(g) {
    var host = document.querySelector('.hero-text');
    if (!host || !g || (!g.fr && !g.en)) return;
    var el = document.createElement('p');
    el.className = 'welcome-note';
    var texte = function () {
      var en = document.documentElement.lang === 'en';
      return (en ? g.en || g.fr : g.fr || g.en) || '';
    };
    el.textContent = texte();
    host.insertBefore(el, host.firstChild);
    new MutationObserver(function () { el.textContent = texte(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  var gSession = get('sessionStorage', 'pf_g');
  if (gSession) { try { accueil(JSON.parse(gSession)); } catch (e) {} }

  var vue = send('view');
  if (vue && vue.then) vue.then(function (res) {
    if (res && res.g && !gSession) {
      set('sessionStorage', 'pf_g', JSON.stringify(res.g));
      accueil(res.g);
    }
  });

  // ----- Temps passé sur la page (onglet visible) : 30 s et 2 min -----
  var actif = 0;
  var depuis = document.visibilityState === 'visible' ? Date.now() : 0;
  var paliers = [[30000, '30s'], [120000, '2min']];
  function compter() {
    var now = Date.now();
    if (depuis) { actif += now - depuis; depuis = now; }
    while (paliers.length && actif >= paliers[0][0]) send(paliers.shift()[1]);
    if (!paliers.length) clearInterval(minuteur);
  }
  var minuteur = setInterval(compter, 2000);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') { depuis = Date.now(); } else { compter(); depuis = 0; }
  });

  // ----- Clics : démos, code, CV, contact, liens, filtres, langue -----
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('a, button.filter, button[data-lang]') : null;
    if (!el) return;
    if (el.matches('button.filter')) return el.dataset.filter === 'all' ? null : send('filtre', el.dataset.filter);
    if (el.matches('button[data-lang]')) return send('langue', el.dataset.lang);
    var href = el.getAttribute('href') || '';
    var m;
    if ((m = href.match(/cv-(fr|en)\.pdf$/))) return send('cv', m[1]);
    if (/^mailto:/i.test(href)) return send('contact', 'e-mail');
    if (/linkedin\.com\/in\//i.test(href)) return send('contact', 'linkedin');
    if (/github\.com/i.test(href)) {
      return send('code', href.replace(/^https?:\/\/github\.com\/Valentin-Auger-Laboratoire\/?/i, '').replace(/\/.*$/, '') || 'profil');
    }
    var cible = href.split(/[?#]/)[0].replace(/index\.html$/, '').replace(/\/$/, '');
    if ((m = cible.match(/(?:^|\/)((?:demos|outils)\/.+)$/))) return send('demo', m[1]);
    if (/^https?:/i.test(href) && el.host !== location.host) return send('lien', el.host);
  }, true);

  document.addEventListener('copy', function () {
    var s = String(window.getSelection ? window.getSelection() : '');
    if (/@/.test(s)) send('contact', 'copie e-mail');
  });

  // ----- Sections atteintes sur la page d'accueil (après défilement) -----
  if (path === '/' && 'IntersectionObserver' in window) {
    var vues = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var id = en.target.id;
        if (en.isIntersecting && !vues[id]) { vues[id] = 1; send('section', id); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -50% 0px' });
    document.querySelectorAll('main > section[id]').forEach(function (s) { io.observe(s); });
  }
})();
