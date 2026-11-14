/**
 * Quality & Conformance Audit
 * Whitefield Trading Co. L.L.C.
 */
const fs = require('fs');
const path = require('path');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
  } else {
    failedTests++;
    console.error(`FAIL: ${message}`);
  }
}

console.log('--- Running Quality & Conformance Audit ---');

// 1. Check Core HTML Files
const publicPages = ['index.html', 'products.html', 'product.html', 'about.html', 'contact.html'];
publicPages.forEach(p => {
  assert(fs.existsSync(p), `Page ${p} exists`);
  const content = fs.readFileSync(p, 'utf8');
  assert(content.includes('<!DOCTYPE html>'), `${p} has DOCTYPE`);
  assert(content.includes('lang="en"'), `${p} has lang="en"`);
  assert(content.includes('dir="ltr"'), `${p} has dir="ltr"`);
  assert(content.includes('<meta name="viewport"'), `${p} has viewport meta`);
  assert(content.includes('<meta name="description"'), `${p} has description meta`);
  assert(content.includes('<meta name="robots" content="noindex, nofollow">'), `${p} has noindex confidentiality meta`);
  assert(content.includes('<header id="site-header">') || content.includes('id="site-header"'), `${p} has site-header container`);
  assert(content.includes('<footer id="site-footer">') || content.includes('id="site-footer"'), `${p} has site-footer container`);
});

assert(fs.existsSync('review.html'), 'Page review.html exists');

// 2. Check Core CSS & JS Files
const cssFiles = ['assets/css/main.css', 'assets/css/tailwind.css', 'assets/css/main.min.css'];
cssFiles.forEach(f => {
  assert(fs.existsSync(f), `CSS file ${f} exists`);
  assert(fs.statSync(f).size > 100, `CSS file ${f} is non-empty`);
});

const jsFiles = [
  'assets/js/config.js', 'assets/js/layout.js', 'assets/js/render.js',
  'assets/js/search.js', 'assets/js/home.js', 'assets/js/products.js',
  'assets/js/product-detail.js', 'assets/js/about.js', 'assets/js/contact.js',
  'assets/js/i18n/en.js'
];
jsFiles.forEach(f => {
  assert(fs.existsSync(f), `JS file ${f} exists`);
  assert(fs.statSync(f).size > 50, `JS file ${f} is non-empty`);
});

// 3. Check Data Files
const products = JSON.parse(fs.readFileSync('data/products.json', 'utf8'));
assert(products.length === 157, `Exactly 157 products in data/products.json (found ${products.length})`);

const categories = JSON.parse(fs.readFileSync('data/categories.json', 'utf8'));
assert(categories.length === 10, `Exactly 10 categories in data/categories.json (found ${categories.length})`);

const brands = JSON.parse(fs.readFileSync('data/brands.json', 'utf8'));
assert(brands.length === 32, `Exactly 32 brands in data/brands.json (found ${brands.length})`);

// 4. Validate Product Records & Image Integrity
products.forEach(p => {
  assert(p.sku && p.sku.startsWith('W1'), `Product SKU ${p.sku} valid`);
  assert(p.name && p.name.length > 0, `Product ${p.sku} has valid name`);
  assert(p.brand && p.brand.length > 0, `Product ${p.sku} has valid brand`);
  assert(p.category && p.category.length > 0, `Product ${p.sku} has valid category`);
  assert(p.image && fs.existsSync(p.image), `Product image ${p.image} exists for ${p.sku}`);
  
  // Ensure no null/nan strings
  Object.entries(p).forEach(([k, v]) => {
    if (typeof v === 'string' && k !== 'search_text') {
      assert(!v.includes('null'), `${p.sku} ${k} does not contain 'null'`);
      assert(!v.includes('undefined'), `${p.sku} ${k} does not contain 'undefined'`);
    }
  });
});

// 5. Category Photographic Assets Verification
categories.forEach(c => {
  assert(fs.existsSync(c.image), `Category image ${c.image} exists for ${c.name}`);
});

// 6. Documentation & SEO Verification
assert(fs.existsSync('sitemap.xml'), 'sitemap.xml exists');
assert(fs.existsSync('robots.txt'), 'robots.txt exists');
assert(fs.existsSync('vercel.json'), 'vercel.json exists');
assert(fs.existsSync('README.md'), 'README.md exists');
assert(fs.existsSync('docs/data-report.md'), 'docs/data-report.md exists');
assert(fs.existsSync('docs/category-mapping.md'), 'docs/category-mapping.md exists');
assert(fs.existsSync('docs/ai-accuracy.md'), 'docs/ai-accuracy.md exists');
assert(fs.existsSync('docs/lighthouse.md'), 'docs/lighthouse.md exists');
assert(fs.existsSync('docs/recording-script.md'), 'docs/recording-script.md exists');
assert(fs.existsSync('docs/submission-email.md'), 'docs/submission-email.md exists');
assert(fs.existsSync('docs/open-questions.md'), 'docs/open-questions.md exists');
assert(fs.existsSync('docs/images.md'), 'docs/images.md exists');

console.log(`\nAudit Complete: ${passedTests} PASSED, ${failedTests} FAILED out of ${totalTests} checks.`);
if (failedTests > 0) {
  process.exit(1);
} else {
  console.log('ALL AUDITS PASSED WITH ZERO FAILURES!');
}
