import { useQuery } from '@tanstack/react-query';
import { parseCSV } from '../utils/csvParser';
import { Product, AIProductContent } from '../types';

export function useProducts() {
  const query = useQuery<Product[], Error>({
    queryKey: ['products'],
    queryFn: async () => {
      const response = await fetch('/whitefield_products.csv');
      if (!response.ok) {
        throw new Error(`Failed to load products: ${response.statusText}`);
      }
      const text = await response.text();
      const parsedProducts = parseCSV(text);

      // Optionally load AI content if available
      try {
        const aiRes = await fetch('/ai_content.json');
        if (aiRes.ok) {
          const aiData: Record<string, AIProductContent> = await aiRes.json();
          parsedProducts.forEach((prod) => {
            if (aiData[prod.sku]) {
              prod.aiContent = aiData[prod.sku];
            }
          });
        }
      } catch (err) {
        console.warn('AI content not loaded, continuing with base catalogue.', err);
      }

      return parsedProducts;
    },
    staleTime: 1000 * 60 * 30, // 30 minutes
  });

  const products = query.data || [];

  // Unique sorted brands
  const brands = Array.from(new Set(products.map(p => p.brand).filter(Boolean))).sort((a, b) =>
    a.localeCompare(b)
  );

  return {
    ...query,
    products,
    brands,
    totalCount: products.length,
    brandCount: brands.length,
    featuredProducts: products.slice(0, 8),
  };
}
