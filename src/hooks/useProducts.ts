import { useQuery } from '@tanstack/react-query';
import { parseCSV } from '../utils/csvParser';
import { Product } from '../types';

export function useProducts() {
  const query = useQuery<Product[], Error>({
    queryKey: ['products'],
    queryFn: async () => {
      const response = await fetch('/whitefield_products.csv');
      if (!response.ok) {
        throw new Error(`Failed to load products: ${response.statusText}`);
      }
      const text = await response.text();
      return parseCSV(text);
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
