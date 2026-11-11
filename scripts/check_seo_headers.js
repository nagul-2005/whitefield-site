const fs = require('fs');

const files = ['index.html', 'products.html', 'product.html', 'about.html', 'contact.html', 'review.html'];
const results = [];

files.forEach(f => {
  if (!fs.existsSync(f)) return;
  const html = fs.readFileSync(f, 'utf8');
  const titleMatch = html.match(/<title>(.*?)<\/title>/);
  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["'](.*?)["']/i);
  const h1Matches = html.match(/<h1[\s\S]*?>([\s\S]*?)<\/h1>/gi) || [];
  const canonicalMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["'](.*?)["']/i);
  const ogTitleMatch = html.match(/<meta\s+property=["']og:title["']\s+content=["'](.*?)["']/i);
  const ogDescMatch = html.match(/<meta\s+property=["']og:description["']\s+content=["'](.*?)["']/i);
  const ogImageMatch = html.match(/<meta\s+property=["']og:image["']\s+content=["'](.*?)["']/i);
  const twitterCardMatch = html.match(/<meta\s+name=["']twitter:card["']\s+content=["'](.*?)["']/i);

  const title = titleMatch ? titleMatch[1] : '';
  const desc = descMatch ? descMatch[1] : '';

  results.push({
    file: f,
    title,
    titleLen: title.length,
    desc,
    descLen: desc.length,
    h1Count: h1Matches.length,
    hasCanonical: !!canonicalMatch,
    canonical: canonicalMatch ? canonicalMatch[1] : '',
    hasOgTitle: !!ogTitleMatch,
    hasOgDesc: !!ogDescMatch,
    hasOgImage: !!ogImageMatch,
    hasTwitterCard: !!twitterCardMatch
  });
});

console.log(JSON.stringify(results, null, 2));
