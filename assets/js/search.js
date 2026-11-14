/**
 * Search Engine for Catalog
 * Whitefield Trading Co. L.L.C.
 */

export function normalizeSearchTerm(str) {
  if (!str) return '';
  return str.toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function searchProducts(products, query) {
  if (!query || !query.trim()) return products;
  
  const cleanQ = normalizeSearchTerm(query);
  const tokens = cleanQ.split(' ').filter(Boolean);

  return products.filter(p => {
    const target = normalizeSearchTerm(`${p.name} ${p.brand} ${p.category} ${p.model || ''} ${p.sku} ${p.variant || ''}`);
    // Every query token must appear in target
    return tokens.every(token => target.includes(token));
  });
}
