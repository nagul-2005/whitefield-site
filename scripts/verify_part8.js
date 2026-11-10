const fs = require('fs');

const pages = ['about.html', 'contact.html'];
const titles = new Set();
const descriptions = new Set();

pages.forEach(file => {
  const html = fs.readFileSync(file, 'utf8');
  
  // h1 check
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  console.log(file, 'H1:', h1Match ? h1Match[1].trim() : 'NONE');
  if (!h1Match) console.error('FAIL: Missing H1 in', file);

  // title check
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  console.log(file, 'Title:', titleMatch ? titleMatch[1].trim() : 'NONE');
  if (titleMatch) {
    if (titles.has(titleMatch[1])) console.error('FAIL: Duplicate title:', titleMatch[1]);
    titles.add(titleMatch[1]);
  }

  // description check
  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["']/i);
  console.log(file, 'Desc:', descMatch ? descMatch[1].trim() : 'NONE');
  if (descMatch) {
    if (descriptions.has(descMatch[1])) console.error('FAIL: Duplicate description:', descMatch[1]);
    descriptions.add(descMatch[1]);
  }
});

// Check contact.html specific features
const contactHtml = fs.readFileSync('contact.html', 'utf8');
console.log('contact.html iframe loading=lazy:', contactHtml.includes('loading="lazy"'));
console.log('contact.html iframe title:', contactHtml.includes('title="Whitefield Trading Co. L.L.C. Location Map'));
console.log('contact.html honeypot:', contactHtml.includes('form-botcheck'));
console.log('contact.html datalist:', contactHtml.includes('product-suggestions'));
console.log('contact.html fallback link:', contactHtml.includes('map-fallback-link'));

// Check about.html specific features
const aboutHtml = fs.readFileSync('about.html', 'utf8');
console.log('about.html arabic logo:', aboutHtml.includes('arabic-name-gold.webp'));
console.log('about.html confirm comments count:', (aboutHtml.match(/CONFIRM/g) || []).length);
console.log('about.html 3 cards:', aboutHtml.includes('what-we-do-card'));
console.log('about.html brands grid:', aboutHtml.includes('about-brands-grid'));
