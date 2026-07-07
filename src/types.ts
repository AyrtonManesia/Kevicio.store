export interface ProductVariant {
  id: string;
  size: string;
  color: string;
  stock: number;
}

export interface ProductSEO {
  metaTitle?: string;
  metaDescription?: string;
  slug?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  discountPrice?: number;
  category: string;
  image: string;
  hoverImage: string;
  images?: string[];
  description: string;
  isNew?: boolean;
  isSale?: boolean;
  isFeatured?: boolean;
  sizeAvailable: string[];
  colorsAvailable?: string[];
  variants?: ProductVariant[];
  seo?: ProductSEO;
  stock?: number;
  sku?: string;
  barcode?: string;
  // Homepage & Visibility Settings
  homepagePosition?: string;
  season?: string;
  displayPriority?: number;
  visibleInStore?: boolean;
  visibleOnHomepage?: boolean;
  visibleInSearch?: boolean;
  showInCollections?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  image: string;
}

export interface GenerationResult {
  imageUrl?: string;
  videoUrl?: string;
  prompt: string;
  timestamp: string;
}
