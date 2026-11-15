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

export interface AIProductContent {
  sku: string;
  product_name: string;
  brand: string;
  category: string;
  seo_title: string;
  meta_description: string;
  features: string[];
  search_tags: string[];
  flags?: string[];
  status: 'approved' | 'pending' | 'flagged';
}

export interface Product {
  sku: string;
  name: string;
  brand: string;
  category: string; // original source category
  displayCategory: DisplayCategory;
  model?: string;
  ean?: string;
  image: string;
  aiContent?: AIProductContent;
}

export type SortOption = 'az' | 'za' | 'brand';
