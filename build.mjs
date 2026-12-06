// Zero-dependency static site generator: node build.mjs  ->  dist/
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { content, company } from './src/content.mjs';

const SITE = process.env.SITE_URL || 'https://huurbaken.example';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const houses = `
<svg class="skyline" viewBox="0 0 520 190" aria-hidden="true" focusable="false">
  <g stroke="#0F3D3E" stroke-width="2" stroke-linejoin="round">
    <path d="M10 180 V70 L40 40 L70 70 V180 Z" fill="#EAE2D0"/>
    <path d="M70 180 V50 H85 L115 20 L145 50 H150 V180 Z" fill="#F7F3EA"/>
    <path d="M150 180 V84 L185 54 L220 84 V180 Z" fill="#E8A33D" fill-opacity=".85"/>
    <path d="M220 180 V60 L255 28 L290 60 V180 Z" fill="#F7F3EA"/>
    <path d="M290 180 V90 H310 V74 L340 50 L370 74 V90 H390 V180 Z" fill="#EAE2D0"/>
    <path d="M390 180 V66 L425 34 L460 66 V180 Z" fill="#F7F3EA"/>
    <path d="M460 180 V92 L490 66 L520 92 V180 Z" fill="#0F3D3E" fill-opacity=".14"/>
  </g>
  <g fill="#0F3D3E">
    <rect x="30" y="86" width="20" height="26" rx="2"/><rect x="30" y="130" width="20" height="50" rx="2"/>
    <rect x="95" y="62" width="22" height="26" rx="2"/><rect x="95" y="106" width="22" height="26" rx="2"/><rect x="104" y="146" width="18" height="34" rx="2"/>
    <rect x="173" y="100" width="24" height="26" rx="2"/><rect x="176" y="144" width="18" height="36" rx="2"/>
    <rect x="243" y="78" width="24" height="26" rx="2"/><rect x="243" y="122" width="24" height="26" rx="2"/><rect x="250" y="156" width="14" height="24" rx="2"/>
    <rect x="328" y="96" width="24" height="26" rx="2"/><rect x="332" y="144" width="18" height="36" rx="2"/>
    <rect x="413" y="84" width="24" height="26" rx="2"/><rect x="413" y="128" width="24" height="26" rx="2"/><rect x="420" y="160" width="14" height="20" rx="2"/>
    <rect x="480" y="112" width="20" height="26" rx="2"/>
  </g>
  <circle cx="255" cy="14" r="5" fill="#E8A33D"/>
  <path d="M243 8 A14 14 0 0 0 243 20 M267 8 A14 14 0 0 1 267 20" fill="none" stroke="#C9821A" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M0 180 H520" stroke="#0F3D3E" stroke-width="3"/>
</svg>`;

const icons = {
  check: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#E8A33D"/><path d="M5.5 10.5l3 3 6-6.5" fill="none" stroke="#0F3D3E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  globe: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg>',
};

function head(t, { path, otherPath, title, description, noindex = false }) {
  const other = t.lang === 'nl' ? 'en' : 'nl';
  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#0F3D3E">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<link rel="canonical" href="${SITE}${path}">
<link rel="alternate" hreflang="${t.lang}" href="${SITE}${path}">
<link rel="alternate" hreflang="${other}" href="${SITE}${otherPath}">
<link rel="alternate" hreflang="x-default" href="${SITE}/nl/">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:locale" content="${t.locale}">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/style.css">
</head>`;
}

function header(t, otherHref, homeHref) {
  const n = t.nav;
  return `<a class="skip" href="#main">${n.skip}</a>
<header class="site-header">
  <div class="wrap bar">
    <a class="brand" href="${homeHref}" aria-label="Huurbaken"><img src="/assets/logo.svg" alt="Huurbaken" width="173" height="43"></a>
    <button class="menu-btn" aria-expanded="false" aria-controls="nav" aria-label="${n.menu}"><span></span><span></span><span></span></button>
    <nav id="nav" class="nav" aria-label="Main">
      <a href="${homeHref}#how">${n.how}</a>
      <a href="${homeHref}#buy">${n.buy}</a>
      <a href="${homeHref}#why">${n.why}</a>
      <a href="${homeHref}#faq">${n.faq}</a>
      <a class="lang" href="${otherHref}" hreflang="${t.lang === 'nl' ? 'en' : 'nl'}" lang="${t.lang === 'nl' ? 'en' : 'nl'}" data-lang="${t.lang === 'nl' ? 'en' : 'nl'}" aria-label="${t.switchLabel}: ${t.otherLangName}">${icons.globe}<span>${t.lang === 'nl' ? 'EN' : 'NL'}</span></a>
      <a class="btn btn-accent nav-cta" href="${homeHref}#contact">${n.cta}</a>
    </nav>
  </div>
</header>`;
}

function footer(t, privacyHref) {
  const f = t.footer;
  return `<footer class="site-footer">
  <div class="wrap foot">
    <div>
      <img src="/assets/logo-white.svg" alt="Huurbaken" width="156" height="39">
      <p class="muted">${f.disclaimer}</p>
    </div>
    <div>
      <h3>${f.contact}</h3>
      <p>${company.address}<br><a href="mailto:${company.email}">${company.email}</a><br><a href="tel:${company.phoneHref}">${company.phone}</a></p>
    </div>
    <div>
      <p><a href="${privacyHref}">${f.privacy}</a></p>
      <p class="muted">${company.kvk}</p>
    </div>
  </div>
  <div class="wrap legal">© ${new Date().getFullYear()} Huurbaken. ${f.rights}</div>
</footer>`;
}

function formHtml(t, privacyHref) {
  const f = t.form;
  const req = (id) => `data-required="${esc(f.required)}"`;
  return `<form id="lead-form" class="card form" name="lead" method="POST" action="/${t.lang}/thanks/" data-netlify="true" netlify-honeypot="bot-field" novalidate
  data-msg-sending="${esc(f.sending)}" data-msg-submit="${esc(f.submit)}" data-msg-error="${esc(f.error)}"
  data-err-email="${esc(f.invalidEmail)}" data-err-phone="${esc(f.invalidPhone)}" data-err-postcode="${esc(f.invalidPostcode)}" data-err-consent="${esc(f.consentRequired)}">
  <h2 id="contact-title">${f.title}</h2>
  <p class="form-sub">${f.sub}</p>
  <input type="hidden" name="form-name" value="lead">
  <input type="hidden" name="language" value="${t.lang}">
  <p class="hp" aria-hidden="true"><label>Do not fill this out: <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
  <div class="grid2">
    <div class="field"><label for="f-name">${f.name} *</label><input id="f-name" name="name" type="text" autocomplete="name" required ${req()}><span class="err" role="alert"></span></div>
    <div class="field"><label for="f-phone">${f.phone} *</label><input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required ${req()}><span class="err" role="alert"></span></div>
  </div>
  <div class="field"><label for="f-email">${f.email} *</label><input id="f-email" name="email" type="email" autocomplete="email" required ${req()}><span class="err" role="alert"></span></div>
  <div class="field"><label for="f-address">${f.address} *</label><input id="f-address" name="property_address" type="text" autocomplete="street-address" required ${req()}><span class="err" role="alert"></span></div>
  <div class="grid2">
    <div class="field"><label for="f-postcode">${f.postcode} *</label><input id="f-postcode" name="postcode" type="text" autocomplete="postal-code" required ${req()}><span class="err" role="alert"></span></div>
    <div class="field"><label for="f-city">${f.city} *</label><input id="f-city" name="city" type="text" autocomplete="address-level2" required ${req()}><span class="err" role="alert"></span></div>
  </div>
  <div class="grid2">
    <div class="field"><label for="f-type">${f.type} *</label>
      <select id="f-type" name="property_type" required ${req()}><option value="">${f.select}</option>${f.types.map((x) => `<option>${x}</option>`).join('')}</select><span class="err" role="alert"></span></div>
    <div class="field"><label for="f-rented">${f.rented} *</label>
      <select id="f-rented" name="rented" required ${req()}><option value="">${f.select}</option><option value="yes">${f.rentedYes}</option><option value="no">${f.rentedNo}</option></select><span class="err" role="alert"></span></div>
  </div>
  <div class="field"><label for="f-rent">${f.rent}</label><input id="f-rent" name="monthly_rent" type="text" inputmode="decimal" placeholder="€"></div>
  <div class="field"><label for="f-msg">${f.message}</label><textarea id="f-msg" name="message" rows="3"></textarea></div>
  <div class="field check"><label><input type="checkbox" name="consent" value="yes" required> <span>${f.consent.replace('{privacy}', privacyHref)}</span></label><span class="err" role="alert"></span></div>
  <button class="btn btn-accent btn-lg" type="submit">${f.submit}</button>
  <p class="form-note">🔒 ${f.note}</p>
  <div class="form-status" role="status" aria-live="polite"></div>
</form>
<div id="lead-success" class="card success" hidden tabindex="-1">
  <div class="tick">${icons.check}</div>
  <h2>${f.successTitle}</h2>
  <p>${f.successText}</p>
</div>`;
}

function home(t) {
  const base = `/${t.lang}/`;
  const other = t.lang === 'nl' ? '/en/' : '/nl/';
  const privacy = `${base}privacy/`;
  const h = t.hero;
  const cards = (items, cls = '') => items.map(([a, b], i) => `<article class="tile ${cls}"><span class="num">${String(i + 1).padStart(2, '0')}</span><h3>${a}</h3><p>${b}</p></article>`).join('');
  return `${head(t, { path: base, otherPath: other, title: t.title, description: t.description })}
<body>
${header(t, other, base)}
<main id="main">
<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow">${h.eyebrow}</p>
      <h1>${h.h1}</h1>
      <p class="lead">${h.lead}</p>
      <ul class="ticks">${h.points.map((p) => `<li>${icons.check}<span>${p}</span></li>`).join('')}</ul>
      ${houses}
    </div>
    <div class="hero-form" id="contact">${formHtml(t, privacy)}</div>
  </div>
</section>

<section class="stats"><div class="wrap stat-row">${t.stats.map(([a, b]) => `<div><strong>${a}</strong><span>${b}</span></div>`).join('')}</div></section>

<section class="section" id="how"><div class="wrap">
  <h2>${t.how.h2}</h2><p class="sub">${t.how.sub}</p>
  <div class="steps">${t.how.steps.map(([a, b], i) => `<article class="step"><span class="bubble">${i + 1}</span><h3>${a}</h3><p>${b}</p></article>`).join('')}</div>
</div></section>

<section class="section alt" id="buy"><div class="wrap">
  <h2>${t.buy.h2}</h2><p class="sub">${t.buy.sub}</p>
  <div class="tiles">${cards(t.buy.items)}</div>
</div></section>

<section class="section" id="why"><div class="wrap">
  <h2>${t.why.h2}</h2><p class="sub">${t.why.sub}</p>
  <div class="whys">${t.why.items.map(([a, b]) => `<article>${icons.check}<div><h3>${a}</h3><p>${b}</p></div></article>`).join('')}</div>
</div></section>

<section class="section alt" id="faq"><div class="wrap narrow">
  <h2>${t.faq.h2}</h2>
  <div class="faq">${t.faq.items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
</div></section>

<section class="section" id="about"><div class="wrap narrow center">
  <h2>${t.about.h2}</h2><p class="lead">${t.about.text}</p>
</div></section>

<section class="cta-band"><div class="wrap cta-inner">
  <div><h2>${t.cta.h2}</h2><p>${t.cta.text}</p></div>
  <a class="btn btn-accent btn-lg" href="#contact">${t.cta.button}</a>
</div></section>
</main>
${footer(t, privacy)}
<script src="/assets/app.js" defer></script>
</body>
</html>`;
}

function privacyPage(t) {
  const base = `/${t.lang}/`;
  const other = t.lang === 'nl' ? '/en/privacy/' : '/nl/privacy/';
  const p = t.privacy;
  return `${head(t, { path: `${base}privacy/`, otherPath: other, title: p.title, description: t.description })}
<body>
${header(t, other, base)}
<main id="main" class="section"><div class="wrap narrow prose">
  <p><a href="${base}">${p.back}</a></p>
  <h1>${p.h1}</h1>
  ${p.sections.map(([a, b]) => `<h2>${a}</h2><p>${b}</p>`).join('')}
</div></main>
${footer(t, `${base}privacy/`)}
<script src="/assets/app.js" defer></script>
</body>
</html>`;
}

function thanksPage(t) {
  const base = `/${t.lang}/`;
  const other = t.lang === 'nl' ? '/en/thanks/' : '/nl/thanks/';
  const f = t.form;
  return `${head(t, { path: `${base}thanks/`, otherPath: other, title: `${t.thanks.h1} — Huurbaken`, description: t.description, noindex: true })}
<body>
${header(t, other, base)}
<main id="main" class="section"><div class="wrap narrow center">
  <div class="card success"><div class="tick">${icons.check}</div><h1>${f.successTitle}</h1><p>${f.successText}</p><p><a class="btn btn-primary" href="${base}">${t.privacy.back.replace('← ', '')}</a></p></div>
</div></main>
${footer(t, `${base}privacy/`)}
<script src="/assets/app.js" defer></script>
</body>
</html>`;
}

const rootRedirect = `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Huurbaken</title>
<link rel="canonical" href="${SITE}/nl/">
<link rel="alternate" hreflang="nl" href="${SITE}/nl/">
<link rel="alternate" hreflang="en" href="${SITE}/en/">
<link rel="alternate" hreflang="x-default" href="${SITE}/nl/">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<noscript><meta http-equiv="refresh" content="0; url=/nl/"></noscript>
<script>
(function () {
  var lang = 'nl';
  try {
    var saved = localStorage.getItem('hb-lang');
    if (saved === 'nl' || saved === 'en') lang = saved;
    else if (!/^nl/i.test(navigator.language || 'nl')) lang = 'en';
  } catch (e) {}
  location.replace('/' + lang + '/' + location.hash);
})();
</script>
</head>
<body><p><a href="/nl/">Nederlands</a> · <a href="/en/">English</a></p></body>
</html>`;

// ---- write ----
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
cpSync('public', 'dist', { recursive: true });
writeFileSync('dist/index.html', rootRedirect);
for (const lang of ['nl', 'en']) {
  const t = content[lang];
  for (const [dir, html] of [['', home(t)], ['privacy/', privacyPage(t)], ['thanks/', thanksPage(t)]]) {
    mkdirSync(`dist/${lang}/${dir}`, { recursive: true });
    writeFileSync(`dist/${lang}/${dir}index.html`, html);
  }
}
const urls = ['/nl/', '/en/', '/nl/privacy/', '/en/privacy/'];
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('Built dist/ (nl + en)');
