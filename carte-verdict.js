/**
 * DebatIA — Carte verdict partageable
 *
 * Chaque verdict produit une carte : une image (1200×630, format des aperçus
 * de liens) en SVG et en PNG, et une page de partage avec balises Open Graph.
 * Le PNG sert aux aperçus WhatsApp, X, Facebook, qui n'affichent pas le SVG.
 * Stockage en mémoire : les cartes disparaissent au redémarrage du serveur.
 */

const crypto = require('crypto');
const path = require('path');

// Conversion SVG → PNG. Si la bibliothèque manque sur la machine, le serveur
// continue de tourner et ne sert que le SVG.
let Resvg = null;
try {
  ({ Resvg } = require('@resvg/resvg-js'));
} catch (erreur) {
  console.warn(`[carte] PNG désactivé : ${erreur.message}`);
}

// Police embarquée (licence SIL OFL, voir polices/OFL.txt) : le serveur de
// production n'a aucune police installée.
const POLICE = 'Crimson Text';
const FICHIERS_POLICE = [
  path.join(__dirname, 'polices', 'CrimsonText-Regular.ttf'),
  path.join(__dirname, 'polices', 'CrimsonText-Bold.ttf'),
];

const MAX_CARTES = 500;
const DUREE_VIE_MS = 7 * 24 * 60 * 60 * 1000; // 7 jours
const ID_VALIDE = /^[A-Za-z0-9_-]{10}$/;

// cartes : Map<id, carte> — l'ordre d'insertion sert à retirer les plus anciennes
const cartes = new Map();

/* ── Utilitaires ─────────────────────────────────────────── */

function echapper(texte) {
  return String(texte)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function nouvelId() {
  return crypto.randomBytes(8).toString('base64url').slice(0, 10);
}

/** Coupe un texte en lignes d'au plus `max` caractères, sans couper les mots. */
function decouper(texte, max, maxLignes) {
  const mots = String(texte).split(/\s+/).filter(Boolean);
  const lignes = [];
  let ligne = '';
  for (const mot of mots) {
    const essai = ligne ? `${ligne} ${mot}` : mot;
    if (essai.length <= max) {
      ligne = essai;
    } else {
      if (ligne) lignes.push(ligne);
      ligne = mot.slice(0, max);
    }
  }
  if (ligne) lignes.push(ligne);
  if (lignes.length > maxLignes) {
    const gardees = lignes.slice(0, maxLignes);
    gardees[maxLignes - 1] = `${gardees[maxLignes - 1].slice(0, max - 1)}…`;
    return gardees;
  }
  return lignes;
}

/** URL publique du serveur : PUBLIC_URL si définie, sinon déduite des en-têtes. */
function urlDeBase(headers = {}) {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/+$/, '');
  const hote = String(headers['x-forwarded-host'] || headers.host || '').split(',')[0].trim();
  if (!/^[A-Za-z0-9.-]+(:\d+)?$/.test(hote)) return '';
  const proto = String(headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
  return `${proto === 'https' ? 'https' : 'http'}://${hote}`;
}

/* ── Stockage ────────────────────────────────────────────── */

function purger() {
  const limite = Date.now() - DUREE_VIE_MS;
  for (const [id, carte] of cartes) {
    if (carte.at < limite || cartes.size >= MAX_CARTES) cartes.delete(id);
    else break;
  }
}

/**
 * Crée une carte à partir d'un verdict.
 * @param {object} verdict  { winner, reason, scores, totalArguments, at }
 * @param {object} extras   { combos: { [joueur]: nombre } }
 */
function creerCarte(verdict, extras = {}) {
  purger();
  let id = nouvelId();
  while (cartes.has(id)) id = nouvelId();

  const carte = {
    id,
    winner: verdict.winner,
    reason: verdict.reason,
    scores: verdict.scores.slice(0, 3),
    totalArguments: verdict.totalArguments,
    combos: (extras.combos && extras.combos[verdict.winner]) || 0,
    at: verdict.at || Date.now(),
  };
  cartes.set(id, carte);
  return carte;
}

function lireCarte(id) {
  if (!ID_VALIDE.test(id)) return null;
  const carte = cartes.get(id);
  if (!carte || carte.at < Date.now() - DUREE_VIE_MS) return null;
  return carte;
}

function liens(id, base) {
  const svgUrl = `${base}/v/${id}.svg`;
  const pngUrl = Resvg ? `${base}/v/${id}.png` : null;
  return {
    id,
    url: `${base}/v/${id}`,
    imageUrl: pngUrl || svgUrl, // PNG si disponible : accepté partout
    svgUrl,
    pngUrl,
  };
}

/* ── Rendu SVG ───────────────────────────────────────────── */

/** Largeur approximative d'un texte en police serif, en multiples de la taille. */
function largeurRelative(texte) {
  let total = 0;
  for (const c of String(texte)) {
    if ('WMmw@'.includes(c)) total += 0.95;
    else if ("iljtf'.,:;!|I ".includes(c)) total += 0.3;
    else if (c >= 'A' && c <= 'Z') total += 0.72;
    else total += 0.52;
  }
  return total;
}

/** Attributs qui compriment le texte s'il risque de dépasser `max` pixels. */
function limiterLargeur(texte, taille, max, gras = false) {
  const estimee = largeurRelative(texte) * taille * (gras ? 1.08 : 1);
  return estimee > max ? ` textLength="${max}" lengthAdjust="spacingAndGlyphs"` : '';
}

function dessinerSvg(carte) {
  const or = '#E8B84A';
  const texte = '#F5EFE0';
  const doux = '#A89F8C';

  const lignesMotif = decouper(carte.reason, 46, 2);
  const motif = lignesMotif
    .map((l, i) => `<text x="80" y="${352 + i * 44}" font-size="34" fill="${texte}"${limiterLargeur(l, 34, 1040)}>${echapper(l)}</text>`)
    .join('');

  // Taille du nom adaptée à sa longueur, pour rester dans la carte
  const tailleNom = Math.max(48, Math.min(96, Math.floor(1040 / (Math.max(1, largeurRelative(carte.winner)) * 1.08))));

  const maxScore = Math.max(1, ...carte.scores.map((s) => s.count));
  const barres = carte.scores
    .map((s, i) => {
      const y = 460 + i * 40;
      const largeur = Math.round((s.count / maxScore) * 360);
      const couleur = i === 0 ? or : '#5C5444';
      return [
        `<text x="80" y="${y + 22}" font-size="24" fill="${i === 0 ? texte : doux}"${limiterLargeur(s.name, 24, 235)}>${echapper(s.name)}</text>`,
        `<rect x="330" y="${y}" width="${largeur}" height="28" rx="6" fill="${couleur}"/>`,
        `<text x="${340 + largeur}" y="${y + 22}" font-size="22" fill="${doux}">${s.count}</text>`,
      ].join('');
    })
    .join('');

  const stats = [
    `${carte.totalArguments} argument${carte.totalArguments > 1 ? 's' : ''}`,
    carte.combos > 0 ? `${carte.combos} Combo${carte.combos > 1 ? 's' : ''} Divin${carte.combos > 1 ? 's' : ''}` : null,
  ]
    .filter(Boolean)
    .join('  ·  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="'${POLICE}', Georgia, 'Times New Roman', serif">
<defs>
<linearGradient id="fond" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#1B1612"/><stop offset="1" stop-color="#2E2418"/>
</linearGradient>
<radialGradient id="halo" cx="0.85" cy="0.2" r="0.6">
<stop offset="0" stop-color="${or}" stop-opacity="0.25"/><stop offset="1" stop-color="${or}" stop-opacity="0"/>
</radialGradient>
</defs>
<rect width="1200" height="630" fill="url(#fond)"/>
<rect width="1200" height="630" fill="url(#halo)"/>
<rect x="24" y="24" width="1152" height="582" rx="18" fill="none" stroke="${or}" stroke-opacity="0.5" stroke-width="2"/>
<g fill="none" stroke="${or}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
<path d="M96 82v30M86 112h20M82 88h28M82 88l-7 14a7 7 0 0 0 14 0zM110 88l-7 14a7 7 0 0 0 14 0z"/>
</g>
<text x="132" y="110" font-size="30" letter-spacing="6" fill="${or}">L'IA A TRANCHÉ</text>
<text x="80" y="160" font-size="24" fill="${doux}">Vainqueur du débat</text>
<text x="80" y="270" font-size="${tailleNom}" font-weight="bold" fill="${texte}"${limiterLargeur(carte.winner, tailleNom, 1040, true)}>${echapper(carte.winner)}</text>
${motif}
${barres}
<text x="1120" y="110" font-size="34" font-weight="bold" text-anchor="end" fill="${texte}">Debat<tspan fill="${or}">IA</tspan></text>
<text x="1120" y="566" font-size="22" text-anchor="end" fill="${doux}">${echapper(stats)}</text>
</svg>`;
}

/* ── Rendu PNG ───────────────────────────────────────────── */

/** Convertit la carte en PNG (une seule fois, puis gardé en mémoire). */
function dessinerPng(carte) {
  if (!Resvg) return null;
  if (!carte.png) {
    const rendu = new Resvg(dessinerSvg(carte), {
      fitTo: { mode: 'width', value: 1200 },
      font: {
        fontFiles: FICHIERS_POLICE,
        loadSystemFonts: false,
        defaultFontFamily: POLICE,
      },
    });
    carte.png = rendu.render().asPng();
  }
  return carte.png;
}

/* ── Page de partage ─────────────────────────────────────── */

function pageHtml(carte, base) {
  const { url, imageUrl, pngUrl } = liens(carte.id, base);
  const typeImage = pngUrl ? 'image/png' : 'image/svg+xml';
  const titre = `${carte.winner} remporte le débat — DebatIA`;
  const description = `${carte.reason} L'IA a tranché. Et toi, tu tiendrais combien d'arguments ?`;
  const appUrl = process.env.APP_URL || '';
  const bouton = appUrl
    ? `<a class="cta" href="${echapper(appUrl)}">Lance ton débat</a>`
    : '';

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${echapper(titre)}</title>
<meta name="description" content="${echapper(description)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="DebatIA">
<meta property="og:title" content="${echapper(titre)}">
<meta property="og:description" content="${echapper(description)}">
<meta property="og:url" content="${echapper(url)}">
<meta property="og:image" content="${echapper(imageUrl)}">
<meta property="og:image:type" content="${typeImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${echapper(imageUrl)}">
<meta name="twitter:title" content="${echapper(titre)}">
<meta name="twitter:description" content="${echapper(description)}">
<style>
body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;background:#120E0A;color:#F5EFE0;font-family:Georgia,serif;padding:16px;box-sizing:border-box}
img{width:100%;max-width:900px;height:auto;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.5)}
.cta{background:#E8B84A;color:#1B1612;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:999px;font-size:18px}
p{color:#A89F8C;margin:0;text-align:center}
</style>
</head>
<body>
<img src="/v/${carte.id}.svg" alt="${echapper(`${carte.winner} remporte le débat. ${carte.reason}`)}">
<p>Verdict rendu par l'IA de DebatIA.</p>
${bouton}
</body>
</html>`;
}

/* ── Routes Express ──────────────────────────────────────── */

function installerRoutes(app) {
  const securite = (res, csp) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Content-Security-Policy', csp);
    res.set('Cache-Control', 'public, max-age=3600');
  };

  app.get(/^\/v\/([A-Za-z0-9_-]{10})\.svg$/, (req, res) => {
    const carte = lireCarte(req.params[0]);
    if (!carte) return res.status(404).json({ error: 'Carte introuvable ou expirée.' });
    securite(res, "default-src 'none'; style-src 'unsafe-inline'");
    res.type('image/svg+xml').send(dessinerSvg(carte));
  });

  app.get(/^\/v\/([A-Za-z0-9_-]{10})\.png$/, (req, res) => {
    const carte = lireCarte(req.params[0]);
    if (!carte) return res.status(404).json({ error: 'Carte introuvable ou expirée.' });
    let png = null;
    try {
      png = dessinerPng(carte);
    } catch (erreur) {
      console.error(`[carte] échec du rendu PNG ${carte.id} : ${erreur.message}`);
    }
    if (!png) return res.status(503).json({ error: 'Image PNG indisponible.' });
    securite(res, "default-src 'none'");
    res.type('image/png').send(png);
  });

  app.get(/^\/v\/([A-Za-z0-9_-]{10})$/, (req, res) => {
    const carte = lireCarte(req.params[0]);
    if (!carte) return res.status(404).json({ error: 'Carte introuvable ou expirée.' });
    securite(res, "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'");
    res.type('html').send(pageHtml(carte, urlDeBase(req.headers)));
  });
}

module.exports = {
  creerCarte,
  lireCarte,
  liens,
  urlDeBase,
  dessinerSvg,
  dessinerPng,
  installerRoutes,
};
