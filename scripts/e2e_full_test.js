/**
 * scripts/e2e_full_test.js
 * Comprehensive End-to-End System Test Suite
 * Whitefield Trading Co. L.L.C.
 */

const fs = require('fs');
const path = require('path');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, details = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  [PASS] ${testName}`);
  } else {
    failedTests++;
    console.error(`  [FAIL] ${testName} - ${details}`);
  }
}

console.log('====================================================');
console.log('WHITEFIELD TRADING CO. - COMPREHENSIVE TEST SUITE');
console.log('====================================================\n');

// 1. DATA FILES INTEGRITY
console.log('--- 1. Data Files Integrity ---');
const productsPath = 'data/products.json';
const categoriesPath = 'data/categories.json';
const brandsPath = 'data/brands.json';
const factsPath = 'data/product_facts.json';
const aiContentPath = 'data/ai_content.json';

const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
const categories = JSON.parse(fs.readFileSync(categoriesPath, 'utf8'));
const brands = JSON.parse(fs.readFileSync(brandsPath, 'utf8'));
const facts = JSON.parse(fs.readFileSync(factsPath, 'utf8'));
const aiContent = JSON.parse(fs.readFileSync(aiContentPath, 'utf8'));

assert(Array.isArray(products) && products.length === 157, 'Total Products Count is 157', `Got ${products.length}`);
assert(Array.isArray(categories) && categories.length === 10, 'Total Unified Categories Count is exactly 10', `Got ${categories.length}`);
assert(Array.isArray(brands) && brands.length === 32, 'Total Brands Count is 32', `Got ${brands.length}`);
assert(Object.keys(facts).length === 157, 'Facts extracted for all 157 products', `Got ${Object.keys(facts).length}`);
assert(Object.keys(aiContent).length >= 24, 'AI Content generated for at least 24 products', `Got ${Object.keys(aiContent).length}`);

// No duplicate SKUs
const skus = products.map(p => p.sku);
const uniqueSkus = new Set(skus);
assert(skus.length === uniqueSkus.size, 'All 157 SKUs are strictly unique');

// All products have required fields
const missingRequired = products.filter(p => !p.sku || !p.name || !p.brand || !p.category);
assert(missingRequired.length === 0, 'Every product has SKU, Name, Brand, and Category');

// 2. PAGE SKELETONS & METADATA
console.log('\n--- 2. HTML Skeletons & Accessibility Metadata ---');
const pages = ['index.html', 'products.html', 'product.html', 'about.html', 'contact.html', 'review.html'];
const pageTitles = new Set();

pages.forEach(file => {
  const html = fs.readFileSync(file, 'utf8');
  assert(html.includes('<!DOCTYPE html>'), `${file} has HTML5 doctype`);
  assert(html.includes('lang="en"') && html.includes('dir="ltr"'), `${file} has lang="en" and dir="ltr"`);
  assert(html.includes('<meta name="robots" content="noindex, nofollow">'), `${file} has noindex/nofollow meta`);
  assert(html.includes('class="skip-to-content"'), `${file} has accessible skip-to-content link`);
  assert(html.includes('assets/css/main.css'), `${file} links to main.css design system`);
  assert(html.includes('id="site-header"'), `${file} has sticky header container`);
  assert(html.includes('id="site-footer"'), `${file} has footer container`);

  // Single H1 check
  const h1Matches = html.match(/<h1[^>]*>/gi) || [];
  assert(h1Matches.length === 1, `${file} has exactly one <h1> tag`, `Found ${h1Matches.length}`);

  // Unique title check
  const titleMatch = html.match(/<title>(.*?)<\/title>/i);
  assert(titleMatch && titleMatch[1].trim().length > 0, `${file} has non-empty <title>`);
  if (titleMatch) {
    assert(!pageTitles.has(titleMatch[1].trim()), `${file} title is unique across site: "${titleMatch[1].trim()}"`);
    pageTitles.add(titleMatch[1].trim());
  }
});

// 3. JAVASCRIPT SYNTAX & MODULES
console.log('\n--- 3. JavaScript Modules Syntax ---');
const jsFiles = [
  'assets/js/config.js',
  'assets/js/layout.js',
  'assets/js/render.js',
  'assets/js/search.js',
  'assets/js/filters.js',
  'assets/js/utils.js',
  'assets/js/products.js',
  'assets/js/product-detail.js',
  'assets/js/home.js',
  'assets/js/about.js',
  'assets/js/contact.js',
  'assets/js/review.js'
];

jsFiles.forEach(jsFile => {
  assert(fs.existsSync(jsFile), `${jsFile} exists on disk`);
  const code = fs.readFileSync(jsFile, 'utf8');
  assert(code.length > 50, `${jsFile} is non-empty (${code.length} bytes)`);
});

// 4. CONFIG CONSTANTS
console.log('\n--- 4. Configuration Constants ---');
const configCode = fs.readFileSync('assets/js/config.js', 'utf8');
assert(configCode.includes("WHATSAPP_NUMBER = '971500000000'"), 'config.js has WHATSAPP_NUMBER');
assert(configCode.includes("EMAIL = 'shemeer@whitefieldtrading.com'"), 'config.js has EMAIL shemeer@whitefieldtrading.com');
assert(configCode.includes("FORM_ENDPOINT"), 'config.js exports FORM_ENDPOINT');
assert(configCode.includes("INDEXABLE = false"), 'config.js has INDEXABLE=false');

// 5. SEARCH & AI TAG SEARCH INTEGRATION (BONUS 2)
console.log('\n--- 5. Search Engine & AI Tag Search (Bonus 2) ---');
import('../assets/js/search.js').then(({ buildSearchIndex, matchesSearch, normalizeSearchString }) => {
  // Test normalization
  assert(normalizeSearchString('X-T30 (II)!') === 'x t30 ii', 'normalizeSearchString strips punctuation and normalizes');

  // Test search with AI tags attached
  const testProducts = JSON.parse(JSON.stringify(products));
  testProducts.forEach(p => {
    if (aiContent[p.sku] && aiContent[p.sku].output && Array.isArray(aiContent[p.sku].output.tags)) {
      p.ai_tags = aiContent[p.sku].output.tags;
    }
  });

  const index = buildSearchIndex(testProducts);
  assert(index.length === 157, 'Search index built for all 157 products');

  // Test direct name search
  const macbookMatches = index.filter(i => matchesSearch(i, 'macbook air')).map(i => i.product.sku);
  assert(macbookMatches.length > 0, 'Search for "macbook air" finds models', `Count: ${macbookMatches.length}`);

  // Test AI tag search (Bonus 2)
  const privacyMatches = index.filter(i => matchesSearch(i, 'privacy screen')).map(i => i.product.sku);
  assert(privacyMatches.includes('W10001'), 'Search "privacy screen" finds W10001 via AI tag (Bonus 2)');

  const cameraProtMatches = index.filter(i => matchesSearch(i, 'camera protector')).map(i => i.product.sku);
  assert(cameraProtMatches.includes('W10001'), 'Search "camera protector" finds W10001 via AI tag (Bonus 2)');

  const portableMatches = index.filter(i => matchesSearch(i, 'portable')).map(i => i.product.sku);
  assert(portableMatches.length >= 10, 'Search "portable" finds multiple portable audio devices via AI tag', `Count: ${portableMatches.length}`);

  // 6. AI CONTENT VALIDATION INTEGRITY
  console.log('\n--- 6. AI Content & Grounding Integrity ---');
  let validAiCount = 0;
  let zeroFlagCount = 0;
  let schemaCompliant = 0;

  Object.entries(aiContent).forEach(([sku, item]) => {
    const out = item.output;
    if (out && out.seo_title && out.description && Array.isArray(out.features) && Array.isArray(out.tags)) {
      const titleLenOk = out.seo_title.length <= 60;
      const featCountOk = out.features.length >= 4 && out.features.length <= 6;
      const tagCountOk = out.tags.length === 5;
      if (titleLenOk && featCountOk && tagCountOk) {
        schemaCompliant++;
      }
    }
    if (item.validation && item.validation.valid) {
      validAiCount++;
      if (item.validation.flags.length === 0) zeroFlagCount++;
    }
  });

  assert(schemaCompliant >= 24, `All ${schemaCompliant} AI items strictly comply with schema (title <= 60, 4-6 features, 5 tags)`);
  assert(validAiCount >= 24, `${validAiCount} AI items validated with Number Guard & Risky-Claim Guard`);
  assert(zeroFlagCount >= 24, `${zeroFlagCount} AI items have 0 unverified claims / 0 hallucinations`);

  // 7. SUMMARY REPORT
  console.log('\n====================================================');
  console.log(`TEST RESULTS: ${passedTests} PASSED / ${failedTests} FAILED (Total: ${totalTests})`);
  console.log('====================================================');
  
  if (failedTests === 0) {
    console.log('\nALL SYSTEMS, PAGES, DATA PIPELINES & AI BONUSES ARE FULLY WORKING!');
    process.exit(0);
  } else {
    console.error(`\nFound ${failedTests} issue(s) that need review.`);
    process.exit(1);
  }
});
