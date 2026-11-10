const fs = require('fs');

const allPages = ['index.html', 'products.html', 'product.html', 'about.html', 'contact.html'];
const pageTitles = {};
const pageH1s = {};

allPages.forEach(page => {
  const content = fs.readFileSync(page, 'utf8');
  const title = (content.match(/<title>([\s\S]*?)<\/title>/i) || [])[1];
  const h1 = (content.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1];
  const h1All = content.match(/<h1[^>]*>/gi) || [];

  pageTitles[page] = title ? title.trim() : 'NONE';
  pageH1s[page] = {
    count: h1All.length,
    h1: h1 ? h1.trim() : 'NONE'
  };
});

console.log('TITLES:', JSON.stringify(pageTitles, null, 2));
console.log('H1s:', JSON.stringify(pageH1s, null, 2));

// Check for duplicate titles
const uniqueTitles = new Set(Object.values(pageTitles));
if (uniqueTitles.size !== allPages.length) {
  console.error('ERROR: Duplicate titles found across pages!');
} else {
  console.log('SUCCESS: All 5 pages have unique titles.');
}

// Check for single H1 per page
let allH1sSingle = true;
Object.entries(pageH1s).forEach(([page, data]) => {
  if (data.count !== 1) {
    console.error(`ERROR: ${page} has ${data.count} h1 tags!`);
    allH1sSingle = false;
  }
});

if (allH1sSingle) {
  console.log('SUCCESS: Every page has exactly one H1 tag.');
}
