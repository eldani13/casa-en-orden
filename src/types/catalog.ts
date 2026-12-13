export type CategorySlug =
  | 'organizacion'
  | 'cocina'
  | 'decoracion'
  | 'dormitorio'
  | 'bano'
  | 'limpieza'
  | 'iluminacion';

export type ProductStatus = 'published' | 'draft' | 'demo';

export interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  categorySlug: CategorySlug;
  categoryName: string;
  image: string;
  gallery: string[];
  price: number | null;
  previousPrice: number | null;
  currency: 'COP';
  store: string;
  affiliateUrl: string;
  status: ProductStatus;
  isDemo: boolean;
  isFeatured: boolean;
  isOffer: boolean;
  offerValidUntil?: string | null;
  recommendationTag: string;
  benefits: string[];
  features: string[];
  publishedAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: CategorySlug;
  description: string;
  seoTitle: string;
  seoDescription: string;
  image: string;
  order: number;
  updatedAt: string;
}

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  sections: ArticleSection[];
  seoTitle: string;
  seoDescription: string;
  categoryTag: string;
  image: string;
  altText: string;
  relatedProductIds: string[];
  status: 'published' | 'draft';
  readingTimeMinutes: number;
  publishedAt: string;
  updatedAt: string;
}

export interface ClickEvent {
  id?: string;
  productId: string;
  productSlug: string;
  store: string;
  sourcePage: string;
  createdAt: string;
}

export interface VisitStat {
  id?: string;
  pagePath: string;
  referrerType: string;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id?: string;
  email: string;
  name?: string;
  consent: boolean;
  source: string;
  createdAt: string;
}

export interface ContactMessage {
  id?: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'reviewed';
  createdAt: string;
}

export interface RouteSEO {
  title: string;
  description: string;
  type?: 'website' | 'article' | 'product';
}
