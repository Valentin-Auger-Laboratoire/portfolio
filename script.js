// ===== Nombre de projets (au bout de la ligne du titre) =====
const projTitle = document.querySelector('.section-title--count');
if (projTitle) projTitle.dataset.count = document.querySelectorAll('.project-card').length;

// ===== Filtres des projets =====
document.querySelectorAll('.filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    document.querySelectorAll('.project-card').forEach(card => {
      card.classList.toggle('hidden', f !== 'all' && !card.dataset.tags.split(' ').includes(f));
    });
  });
});

// ===== Menu mobile =====
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));

// ===== Lien actif dans la nav selon la section visible =====
const links = [...nav.querySelectorAll('a')];
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('#accueil, main section[id]').forEach(s => observer.observe(s));



// ===== Tags des projets en anglais =====
const TAGS_EN = {
"Alertes": "Alerts",
"Ampli différentiel": "Differential amplifier",
"Ampli op": "Op-amp",
"Analyse de la marche": "Gait analysis",
"Analyse numérique": "Numerical analysis",
"Analyse spectrale": "Spectral analysis",
"Analyseur syntaxique": "Parser",
"Assemblage": "Assembly",
"Asservissement": "Control systems",
"Aérodynamique": "Aerodynamics",
"Bielle-manivelle": "Slider-crank",
"Biomécanique": "Biomechanics",
"Bode / marges": "Bode / margins",
"Boucle fermée": "Closed loop",
"Capteur de température": "Temperature sensor",
"Capteur piézoélectrique": "Piezoelectric sensor",
"Capteurs": "Sensors",
"Champ magnétique": "Magnetic field",
"Chaîne de mesure": "Measurement chain",
"Chiffres manuscrits": "Handwritten digits",
"Cinématique": "Kinematics",
"Cinématique inverse": "Inverse kinematics",
"Circuits LC": "LC circuits",
"Dimensionnement moteur": "Motor sizing",
"Disponibilité": "Availability",
"Durée de vie L10": "L10 life",
"Dynamique": "Dynamics",
"Découpe laser": "Laser cutting",
"Dérivation symbolique": "Symbolic differentiation",
"Engrenages": "Gears",
"Entrepôt en étoile": "Star schema",
"Espace k": "k-space",
"Esquisses et contraintes": "Sketches and constraints",
"Export CSV": "CSV export",
"Expressions du visage": "Facial expressions",
"Feuilles de style Qt": "Qt style sheets",
"Fiabilité": "Reliability",
"Fibre optique": "Optical fibre",
"Filtrage numérique": "Digital filtering",
"Filtre RC": "RC filter",
"Filtre de Kalman": "Kalman filter",
"Flexion": "Bending",
"Guidage en rotation": "Rotational guidance",
"Horlogerie": "Clockmaking",
"Hystérésis": "Hysteresis",
"Interaction gestuelle": "Gesture interaction",
"Interférences": "Interference",
"Intervalles de confiance": "Confidence intervals",
"Jacobienne": "Jacobian",
"Langue des signes": "Sign language",
"Liaison série": "Serial link",
"Liaisons mécaniques": "Mechanical joints",
"Loi de Weibull": "Weibull distribution",
"Loi entrée-sortie": "Input-output law",
"Moindres carrés": "Least squares",
"Morphologie": "Morphology",
"Moteur CC": "DC motor",
"Mécanique": "Mechanics",
"Méthodes numériques": "Numerical methods",
"MQTT (simulé)": "MQTT (simulated)",
"Odométrie": "Odometry",
"Optique géométrique": "Geometrical optics",
"Pare-feu": "Firewall",
"Plan d'adressage": "Addressing plan",
"Planification de trajectoire": "Path planning",
"Pointage vidéo": "Video tracking",
"Pont de Wheatstone": "Wheatstone bridge",
"Profil NACA": "NACA profile",
"Prototypage": "Prototyping",
"Qualité des données": "Data quality",
"RDM": "Strength of materials",
"RGPD": "GDPR",
"Relais": "Relay",
"Relation de Willis": "Willis equation",
"Robot mobile": "Mobile robot",
"Rotule": "Ball joint",
"Roulements": "Bearings",
"Régression": "Regression",
"Résonance": "Resonance",
"Rétroprojection filtrée": "Filtered back-projection",
"Rétropropagation": "Backpropagation",
"Score z": "z-score",
"Signal biomédical": "Biomedical signal",
"Signaux / slots": "Signals / slots",
"Sécurité": "Security",
"Tomodensitométrie": "Computed tomography",
"Tracé de rayons": "Ray tracing",
"Train épicycloïdal": "Epicyclic gear train",
"Traitement d'image": "Image processing",
"Transmission de puissance": "Power transmission",
"Vis sans fin": "Worm gear",
"k-anonymat": "k-anonymity",
"Électromagnétisme": "Electromagnetism",
"Éléments finis": "Finite elements",
"Équations de Bloch": "Bloch equations",
"Supervision": "Monitoring"
};

// ===== Langue FR / EN =====
// Le français est dans index.html ; l'anglais dans traduction-anglais.js (window.I18N_EN).
(() => {
  const EN = window.I18N_EN || {};
  const textEls = [...document.querySelectorAll('[data-i18n]')];
  const attrEls = [...document.querySelectorAll('[data-i18n-attr]')];
  // On mémorise le français d'origine pour pouvoir y revenir
  textEls.forEach(el => { el.dataset.fr = el.innerHTML; });
  attrEls.forEach(el => {
    el._fr = {};
    el.dataset.i18nAttr.split(';').forEach(pair => {
      const [attr] = pair.split(':');
      el._fr[attr] = el.getAttribute(attr);
    });
  });

  const tagEls = [...document.querySelectorAll('.tags li')];
  tagEls.forEach(el => { el.dataset.frTag = el.textContent; });

  function setLang(lang) {
    const en = lang === 'en';
    tagEls.forEach(el => {
      const fr = el.dataset.frTag;
      el.textContent = en && TAGS_EN[fr] ? TAGS_EN[fr] : fr;
    });
    document.documentElement.lang = en ? 'en' : 'fr';
    textEls.forEach(el => {
      const key = el.dataset.i18n;
      el.innerHTML = en && EN[key] != null ? EN[key] : el.dataset.fr;
    });
    attrEls.forEach(el => {
      el.dataset.i18nAttr.split(';').forEach(pair => {
        const [attr, key] = pair.split(':');
        el.setAttribute(attr, en && EN[key] != null ? EN[key] : el._fr[attr]);
      });
    });
    document.querySelectorAll('.lang-switch button').forEach(b =>
      b.setAttribute('aria-pressed', b.dataset.lang === lang));
    // CV : la version dans la langue choisie passe en premier
    const cv = document.querySelector('.cv-block');
    const cvLang = cv && cv.querySelector(en ? 'a[href$="cv-en.pdf"]' : 'a[href$="cv-fr.pdf"]');
    if (cvLang && cv.firstElementChild !== cvLang) cv.prepend(cvLang);
    try { localStorage.setItem('lang', lang); } catch (e) {}
  }

  // Un clic sur FR / EN est mémorisé ('langChoix') ; 'lang' sert aussi aux démos
  document.querySelectorAll('.lang-switch button').forEach(b =>
    b.addEventListener('click', () => {
      try { localStorage.setItem('langChoix', b.dataset.lang); } catch (e) {}
      setLang(b.dataset.lang);
    }));

  // Langue au chargement : anglais pour tout le monde, sauf si le visiteur a cliqué sur FR
  let lang = null;
  try { lang = localStorage.getItem('langChoix'); } catch (e) {}
  setLang(lang === 'fr' ? 'fr' : 'en');
})();

// ===== Thème clair / sombre (clair par défaut ; le choix est mémorisé dans 'theme') =====
const themeBtns = document.querySelectorAll('[data-theme-choice]');
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  themeBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themeChoice === t)));
}
setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
themeBtns.forEach(b => b.addEventListener('click', () => {
  setTheme(b.dataset.themeChoice);
  try { localStorage.setItem('theme', b.dataset.themeChoice); } catch (e) {}
}));
