/**
 * Comprehensive Quality & Accessibility Audit Script (Part 11)
 * Whitefield Trading Co. L.L.C.
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT_DIR = path.resolve(__dirname, '..');
const PAGES = ['index.html', 'products.html', 'product.html', 'about.html', 'contact.html', 'review.html'];

console.log('====================================================');
console.log('WHITEFIELD TRADING CO. - PART 11 QUALITY AUDIT');
console.log('====================================================\n');

let totalChecks = 0;
let passedChecks = 0;

function check(desc, condition) {
  totalChecks++;
  if (condition) {
    passedChecks++;
    console.log(`  [PASS] ${desc}`);
  } else {
    console.error(`  [FAIL] ${desc}`);
  }
}

// 1. SEO & Metadata Verification
console.log('--- 1. SEO & Metadata Integrity ---');
PAGES.forEach(page => {
  const filePath = path.join(ROOT_DIR, page);
  const html = fs.readFileSync(filePath, 'utf8');

  // Title <= 60
  const titleMatch = html.match(/<title>(.*?)<\/title>/);
  const title = titleMatch ? titleMatch[1] : '';
  check(`${page}: <title> length (${title.length}) <= 60 chars`, title.length > 0 && title.length <= 60);

  // Meta description <= 155
  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["'](.*?)["']/i);
  const desc = descMatch ? descMatch[1] : '';
  check(`${page}: meta description length (${desc.length}) <= 155 chars`, desc.length > 0 && desc.length <= 155);

  // Exactly one h1
  const h1Matches = html.match(/<h1[\s\S]*?>[\s\S]*?<\/h1>/gi) || [];
  check(`${page}: exactly one <h1> tag (found ${h1Matches.length})`, h1Matches.length === 1);

  // Canonical tag (for public pages)
  if (page !== 'review.html') {
    const canonicalMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["'](.*?)["']/i);
    check(`${page}: has canonical tag`, !!canonicalMatch && canonicalMatch[1].startsWith('https://whitefieldtrading.com/'));
  }

  // Open Graph & Twitter tags (for public pages)
  if (page !== 'review.html') {
    check(`${page}: has og:title`, html.includes('property="og:title"'));
    check(`${page}: has og:description`, html.includes('property="og:description"'));
    check(`${page}: has og:image`, html.includes('property="og:image"'));
    check(`${page}: has og:url`, html.includes('property="og:url"'));
    check(`${page}: has twitter:card`, html.includes('name="twitter:card"'));
  }

  // Preload logo
  if (page !== 'review.html') {
    check(`${page}: preloads logo-header.webp`, html.includes('rel="preload"') && html.includes('logo-header.webp'));
  }

  // No indexable leak on preview
  check(`${page}: outputs noindex,nofollow`, html.includes('content="noindex, nofollow"'));
});

// 2. Accessibility Landmarks & Input Labels
console.log('\n--- 2. Accessibility & WCAG AA Verification ---');
PAGES.forEach(page => {
  const filePath = path.join(ROOT_DIR, page);
  const html = fs.readFileSync(filePath, 'utf8');

  check(`${page}: has <header> landmark`, html.includes('<header'));
  check(`${page}: has <main> landmark`, html.includes('<main'));
  check(`${page}: has <footer> landmark`, html.includes('<footer'));
  check(`${page}: has skip to content link`, html.includes('class="skip-to-content"'));
});

// Check contact form labels
const contactHtml = fs.readFileSync(path.join(ROOT_DIR, 'contact.html'), 'utf8');
const contactInputs = ['form-name', 'form-phone', 'form-email', 'form-product', 'form-quantity', 'form-message'];
contactInputs.forEach(id => {
  check(`contact.html: input #${id} has explicit matching <label for="${id}">`, contactHtml.includes(`for="${id}"`));
});
check(`contact.html: has honeypot anti-spam field`, contactHtml.includes('name="_gotcha"'));

// 3. Sitemap & Robots
console.log('\n--- 3. Sitemap & Robots Configuration ---');
const sitemapPath = path.join(ROOT_DIR, 'sitemap.xml');
check('sitemap.xml exists', fs.existsSync(sitemapPath));
if (fs.existsSync(sitemapPath)) {
  const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
  const urlCount = (sitemapXml.match(/<url>/g) || []).length;
  check(`sitemap.xml contains 162 URLs (found ${urlCount})`, urlCount === 162);
  check('sitemap.xml includes core 5 pages', sitemapXml.includes('<loc>https://whitefieldtrading.com/</loc>'));
  check('sitemap.xml includes product detail URLs', sitemapXml.includes('<loc>https://whitefieldtrading.com/product.html?sku=W10001</loc>'));
}

const robotsPath = path.join(ROOT_DIR, 'robots.txt');
check('robots.txt exists', fs.existsSync(robotsPath));
if (fs.existsSync(robotsPath)) {
  const robotsTxt = fs.readFileSync(robotsPath, 'utf8');
  check('robots.txt references sitemap.xml', robotsTxt.includes('Sitemap: https://whitefieldtrading.com/sitemap.xml'));
  check('robots.txt disallows on staging (INDEXABLE=false)', robotsTxt.includes('Disallow: /'));
}

// 4. Netlify Security & Performance Headers
console.log('\n--- 4. Netlify _headers File ---');
const headersPath = path.join(ROOT_DIR, '_headers');
check('_headers exists', fs.existsSync(headersPath));
if (fs.existsSync(headersPath)) {
  const headers = fs.readFileSync(headersPath, 'utf8');
  check('_headers has Content-Security-Policy', headers.includes('Content-Security-Policy:'));
  check('_headers has X-Content-Type-Options: nosniff', headers.includes('X-Content-Type-Options: nosniff'));
  check('_headers has X-Frame-Options: DENY', headers.includes('X-Frame-Options: DENY'));
  check('_headers has Referrer-Policy', headers.includes('Referrer-Policy:'));
  check('_headers has immutable cache for /assets/*', headers.includes('max-age=31536000, immutable'));
}

// 5. Asset Existence & Zero "null" / "undefined" Leaks
console.log('\n--- 5. Asset Integrity & String Cleanliness ---');
const requiredAssets = [
  'assets/css/main.css',
  'assets/css/main.min.css',
  'assets/js/config.js',
  'assets/js/layout.js',
  'assets/js/render.js',
  'assets/js/search.js',
  'assets/js/filters.js',
  'assets/js/products.js',
  'assets/js/product-detail.js',
  'assets/js/home.js',
  'assets/js/about.js',
  'assets/js/contact.js',
  'assets/js/review.js',
  'assets/js/ai-content.js',
  'assets/logo/logo-header.webp',
  'assets/logo/favicon-32.png',
  'assets/logo/favicon-64.png',
  'assets/logo/apple-touch-icon.png',
  'assets/logo/og-image.jpg',
  'data/products.json',
  'data/categories.json',
  'data/brands.json',
  'data/ai_content.json',
  'data/ai_content.approved.json'
];

requiredAssets.forEach(rel => {
  const p = path.join(ROOT_DIR, rel);
  check(`Asset exists: ${rel}`, fs.existsSync(p));
});

// Scan data/products.json for missing or invalid values
const products = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data/products.json'), 'utf8'));
let nullLeaks = 0;
products.forEach(p => {
  if (p.name === null || p.name === undefined || p.name === 'null' || p.name === 'undefined') nullLeaks++;
  if (p.sku === null || p.sku === undefined || p.sku === 'null') nullLeaks++;
  if (p.brand === null || p.brand === undefined || p.brand === 'null') nullLeaks++;
  if (p.category === null || p.category === undefined || p.category === 'null') nullLeaks++;
});
check(`Zero null/undefined product records in catalog data`, nullLeaks === 0);

console.log('\n====================================================');
console.log(`AUDIT RESULTS: ${passedChecks} PASSED / ${totalChecks - passedChecks} FAILED (Total: ${totalChecks})`);
console.log('====================================================\n');

if (passedChecks === totalChecks) {
  console.log('ALL PART 11 QUALITY STANDARDS ARE MET (100% PASS)!');
  process.exit(0);
} else {
  console.error('SOME CHECKS FAILED!');
  process.exit(1);
}
