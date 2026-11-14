export type DisplayCategory =
  | 'Audio'
  | 'Cameras & Imaging'
  | 'Computing'
  | 'Gaming'
  | 'Mobile'
  | 'Mobile Accessories'
  | 'Home & Personal Care'
  | 'Storage'
  | 'Wearables';

export interface Product {
  sku: string;
  name: string;
  brand: string;
  category: string; // original source category
  displayCategory: DisplayCategory;
  model?: string;
  ean?: string;
  image: string;
}

export type SortOption = 'az' | 'za' | 'brand';
