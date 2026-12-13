import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { FIELD_LIMITS, generateSafeId, isSafeHttpUrl, isSafeImageSrc, slugify } from './utils';
import type {
  Article,
  Category,
  ClickEvent,
  ContactMessage,
  NewsletterSubscriber,
  Product,
  VisitStat,
} from '../types/catalog';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

export async function fetchPublicCatalog(includeDrafts: boolean): Promise<{
  products: Product[];
  categories: Category[];
  articles: Article[];
  firestoreProductIds: Set<string>;
}> {
  const productsPath = 'products';
  const categoriesPath = 'categories';
  const articlesPath = 'articles';

  try {
    const productsQuery = includeDrafts
      ? query(collection(db, productsPath), limit(100))
      : query(collection(db, productsPath), where('status', 'in', ['published', 'demo']), limit(100));

    const categoriesQuery = query(collection(db, categoriesPath), orderBy('order', 'asc'), limit(30));

    const articlesQuery = includeDrafts
      ? query(collection(db, articlesPath), limit(60))
      : query(collection(db, articlesPath), where('status', '==', 'published'), limit(60));

    const [prodSnap, catSnap, artSnap] = await Promise.all([
      getDocs(productsQuery),
      getDocs(categoriesQuery),
      getDocs(articlesQuery),
    ]);

    const firestoreProductIds = new Set<string>();
    const products: Product[] = prodSnap.docs.map((d) => {
      const data = d.data();
      firestoreProductIds.add(d.id);
      return {
        id: d.id,
        name: String(data.name || ''),
        slug: String(data.slug || ''),
        shortDescription: String(data.shortDescription || ''),
        description: String(data.description || ''),
        categorySlug: data.categorySlug,
        categoryName: String(data.categoryName || ''),
        image: String(data.image || ''),
        gallery: Array.isArray(data.gallery) ? data.gallery.map(String) : [],
        price: typeof data.price === 'number' ? data.price : null,
        previousPrice: typeof data.previousPrice === 'number' ? data.previousPrice : null,
        currency: 'COP',
        store: String(data.store || ''),
        affiliateUrl: String(data.affiliateUrl || ''),
        status: data.status,
        isDemo: Boolean(data.isDemo),
        isFeatured: Boolean(data.isFeatured),
        isOffer: Boolean(data.isOffer),
        offerValidUntil: data.offerValidUntil ? String(data.offerValidUntil) : null,
        recommendationTag: String(data.recommendationTag || 'Recomendado'),
        benefits: Array.isArray(data.benefits) ? data.benefits.map(String) : [],
        features: Array.isArray(data.features) ? data.features.map(String) : [],
        publishedAt: timestampToIso(data.publishedAt),
        updatedAt: timestampToIso(data.updatedAt),
      };
    });

    const categories: Category[] = catSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        slug: data.slug,
        description: String(data.description || ''),
        seoTitle: String(data.seoTitle || ''),
        seoDescription: String(data.seoDescription || ''),
        image: String(data.image || ''),
        order: typeof data.order === 'number' ? data.order : 1,
        updatedAt: timestampToIso(data.updatedAt),
      };
    });

    const articles: Article[] = artSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        slug: String(data.slug || ''),
        excerpt: String(data.excerpt || ''),
        sections: Array.isArray(data.sections) ? data.sections : [],
        seoTitle: String(data.seoTitle || ''),
        seoDescription: String(data.seoDescription || ''),
        categoryTag: String(data.categoryTag || ''),
        image: String(data.image || ''),
        altText: String(data.altText || ''),
        relatedProductIds: Array.isArray(data.relatedProductIds) ? data.relatedProductIds.map(String) : [],
        status: data.status === 'draft' ? 'draft' : 'published',
        readingTimeMinutes: typeof data.readingTimeMinutes === 'number' ? data.readingTimeMinutes : 4,
        publishedAt: timestampToIso(data.publishedAt),
        updatedAt: timestampToIso(data.updatedAt),
      };
    });

    return { products, categories, articles, firestoreProductIds };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, productsPath);
  }
}

export async function fetchClickEvents(): Promise<ClickEvent[]> {
  const path = 'click_events';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        productId: String(data.productId || ''),
        productSlug: String(data.productSlug || ''),
        store: String(data.store || ''),
        sourcePage: String(data.sourcePage || ''),
        createdAt: timestampToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function recordClickEvent(input: {
  productId: string;
  productSlug: string;
  store: string;
  sourcePage: string;
}): Promise<void> {
  const id = generateSafeId('clk');
  const path = `click_events/${id}`;
  try {
    await setDoc(doc(db, 'click_events', id), {
      productId: input.productId,
      productSlug: slugify(input.productSlug),
      store: input.store.slice(0, FIELD_LIMITS.storeMax),
      sourcePage: input.sourcePage.slice(0, 160),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function recordVisitStat(pagePath: string): Promise<void> {
  const id = generateSafeId('vis');
  const path = `visit_stats/${id}`;
  try {
    const referrerType = document.referrer ? 'referral' : 'direct';
    await setDoc(doc(db, 'visit_stats', id), {
      pagePath: pagePath.slice(0, 160) || '/',
      referrerType,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function subscribeNewsletter(input: {
  email: string;
  name?: string;
  consent: boolean;
  source: string;
}): Promise<void> {
  const cleanEmail = input.email.trim().toLowerCase();
  if (!FIELD_LIMITS.emailPattern.test(cleanEmail) || !input.consent) {
    throw new Error('Ingresa un correo electrónico válido y acepta el consentimiento.');
  }
  const id = generateSafeId('sub');
  const path = `newsletter_subscribers/${id}`;
  const payload: Record<string, unknown> = {
    email: cleanEmail.slice(0, 160),
    consent: true,
    source: input.source.slice(0, 60),
    createdAt: serverTimestamp(),
  };
  if (input.name && input.name.trim().length > 0) {
    payload.name = input.name.trim().slice(0, 80);
  }
  try {
    await setDoc(doc(db, 'newsletter_subscribers', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  const id = generateSafeId('msg');
  const path = `contact_messages/${id}`;
  try {
    await setDoc(doc(db, 'contact_messages', id), {
      name: input.name.trim().slice(0, 100),
      email: input.email.trim().toLowerCase().slice(0, 160),
      subject: input.subject.trim().slice(0, 140),
      message: input.message.trim().slice(0, FIELD_LIMITS.contactMessageMax),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserFavorites(userId: string): Promise<string[]> {
  const path = `users/${userId}/favorites`;
  try {
    const snap = await getDocs(query(collection(db, 'users', userId, 'favorites'), limit(100)));
    return snap.docs.map((d) => d.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function setUserFavorite(userId: string, productId: string, favorite: boolean): Promise<void> {
  const path = `users/${userId}/favorites/${productId}`;
  try {
    if (favorite) {
      await setDoc(doc(db, 'users', userId, 'favorites', productId), {
        userId,
        productId,
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(doc(db, 'users', userId, 'favorites', productId));
    }
  } catch (error) {
    handleFirestoreError(error, favorite ? OperationType.CREATE : OperationType.DELETE, path);
  }
}

export async function upsertProduct(product: Product, isNew: boolean): Promise<void> {
  const safeId = FIELD_LIMITS.idPattern.test(product.id) ? product.id : generateSafeId('prod');
  const path = `products/${safeId}`;
  const safeImage = isSafeImageSrc(product.image) ? product.image : 'svg:organizador-modular';
  const safeGallery = product.gallery.filter(isSafeImageSrc).slice(0, 6);
  if (safeGallery.length === 0) safeGallery.push(safeImage);

  const safeAffiliateUrl =
    product.affiliateUrl.trim() === ''
      ? ''
      : isSafeHttpUrl(product.affiliateUrl.trim())
        ? product.affiliateUrl.trim().slice(0, FIELD_LIMITS.affiliateUrlMax)
        : '';

  const basePayload = {
    name: product.name.trim().slice(0, FIELD_LIMITS.productNameMax),
    slug: slugify(product.slug || product.name),
    shortDescription: product.shortDescription.trim().slice(0, FIELD_LIMITS.shortDescMax),
    description: product.description.trim().slice(0, FIELD_LIMITS.descriptionMax),
    categorySlug: product.categorySlug,
    categoryName: product.categoryName.trim().slice(0, 60),
    image: safeImage.slice(0, FIELD_LIMITS.imageMax),
    gallery: safeGallery,
    price: typeof product.price === 'number' && product.price >= 0 ? product.price : null,
    previousPrice:
      typeof product.previousPrice === 'number' && product.previousPrice >= 0 ? product.previousPrice : null,
    store: product.store.trim().slice(0, FIELD_LIMITS.storeMax),
    affiliateUrl: safeAffiliateUrl,
    status: product.status,
    isDemo: Boolean(product.isDemo),
    isFeatured: Boolean(product.isFeatured),
    isOffer: Boolean(product.isOffer),
    offerValidUntil: product.offerValidUntil ? product.offerValidUntil.trim().slice(0, FIELD_LIMITS.offerValidUntilMax) : null,
    recommendationTag: product.recommendationTag.trim().slice(0, FIELD_LIMITS.recommendationTagMax),
    benefits: product.benefits.map((b) => b.trim().slice(0, 200)).filter(Boolean).slice(0, 8),
    features: product.features.map((f) => f.trim().slice(0, 200)).filter(Boolean).slice(0, 10),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'products', safeId), {
        id: safeId,
        ...basePayload,
        currency: 'COP',
        publishedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'products', safeId), basePayload);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteProductById(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertCategory(category: Category): Promise<void> {
  const safeId = FIELD_LIMITS.idPattern.test(category.id) ? category.id : generateSafeId('cat');
  const path = `categories/${safeId}`;
  const safeImage = isSafeImageSrc(category.image) ? category.image : 'svg:limpieza';
  try {
    await setDoc(
      doc(db, 'categories', safeId),
      {
        id: safeId,
        name: category.name.trim().slice(0, 60),
        slug: slugify(category.slug || category.name),
        description: category.description.trim().slice(0, 500),
        seoTitle: category.seoTitle.trim().slice(0, 120),
        seoDescription: category.seoDescription.trim().slice(0, 240),
        image: safeImage.slice(0, FIELD_LIMITS.imageMax),
        order: Number(category.order) || 1,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertArticle(article: Article, isNew: boolean): Promise<void> {
  const safeId = FIELD_LIMITS.idPattern.test(article.id) ? article.id : generateSafeId('art');
  const path = `articles/${safeId}`;
  const safeImage = isSafeImageSrc(article.image) ? article.image : '/src/assets/images/hero_modern_kitchen_1797183994376.jpg';
  const basePayload = {
    title: article.title.trim().slice(0, FIELD_LIMITS.articleTitleMax),
    slug: slugify(article.slug || article.title),
    excerpt: article.excerpt.trim().slice(0, FIELD_LIMITS.articleExcerptMax),
    sections: article.sections.slice(0, 12),
    seoTitle: article.seoTitle.trim().slice(0, 120),
    seoDescription: article.seoDescription.trim().slice(0, 240),
    categoryTag: article.categoryTag.trim().slice(0, 60),
    image: safeImage.slice(0, FIELD_LIMITS.imageMax),
    altText: article.altText.trim().slice(0, 240),
    relatedProductIds: article.relatedProductIds.slice(0, 6),
    status: article.status,
    readingTimeMinutes: Math.max(1, Math.min(60, Number(article.readingTimeMinutes) || 4)),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'articles', safeId), {
        id: safeId,
        ...basePayload,
        publishedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'articles', safeId), basePayload);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteArticleById(articleId: string): Promise<void> {
  const path = `articles/${articleId}`;
  try {
    await deleteDoc(doc(db, 'articles', articleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAdminDashboardRecords(): Promise<{
  subscribers: NewsletterSubscriber[];
  messages: ContactMessage[];
  visits: VisitStat[];
}> {
  try {
    const [subSnap, msgSnap, visSnap] = await Promise.all([
      getDocs(query(collection(db, 'newsletter_subscribers'), orderBy('createdAt', 'desc'), limit(100))),
      getDocs(query(collection(db, 'contact_messages'), orderBy('createdAt', 'desc'), limit(100))),
      getDocs(query(collection(db, 'visit_stats'), orderBy('createdAt', 'desc'), limit(200))),
    ]);

    return {
      subscribers: subSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          email: String(data.email || ''),
          name: data.name ? String(data.name) : undefined,
          consent: Boolean(data.consent),
          source: String(data.source || ''),
          createdAt: timestampToIso(data.createdAt),
        };
      }),
      messages: msgSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name || ''),
          email: String(data.email || ''),
          subject: String(data.subject || ''),
          message: String(data.message || ''),
          status: data.status === 'reviewed' ? 'reviewed' : 'new',
          createdAt: timestampToIso(data.createdAt),
        };
      }),
      visits: visSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          pagePath: String(data.pagePath || '/'),
          referrerType: String(data.referrerType || 'direct'),
          createdAt: timestampToIso(data.createdAt),
        };
      }),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'newsletter_subscribers');
  }
}

export async function markContactMessageStatus(id: string, status: 'new' | 'reviewed'): Promise<void> {
  const path = `contact_messages/${id}`;
  try {
    await updateDoc(doc(db, 'contact_messages', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncInitialCatalogToFirestore(
  categories: Category[],
  products: Product[],
  articles: Article[]
): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const cat of categories) {
      batch.set(doc(db, 'categories', cat.id), {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        seoTitle: cat.seoTitle,
        seoDescription: cat.seoDescription,
        image: cat.image,
        order: cat.order,
        updatedAt: serverTimestamp(),
      });
    }
    for (const prod of products) {
      batch.set(doc(db, 'products', prod.id), {
        id: prod.id,
        name: prod.name,
        slug: prod.slug,
        shortDescription: prod.shortDescription,
        description: prod.description,
        categorySlug: prod.categorySlug,
        categoryName: prod.categoryName,
        image: prod.image,
        gallery: prod.gallery,
        price: prod.price,
        previousPrice: prod.previousPrice,
        currency: 'COP',
        store: prod.store,
        affiliateUrl: prod.affiliateUrl,
        status: prod.status,
        isDemo: prod.isDemo,
        isFeatured: prod.isFeatured,
        isOffer: prod.isOffer,
        offerValidUntil: prod.offerValidUntil ?? null,
        recommendationTag: prod.recommendationTag,
        benefits: prod.benefits,
        features: prod.features,
        publishedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const art of articles) {
      batch.set(doc(db, 'articles', art.id), {
        id: art.id,
        title: art.title,
        slug: art.slug,
        excerpt: art.excerpt,
        sections: art.sections,
        seoTitle: art.seoTitle,
        seoDescription: art.seoDescription,
        categoryTag: art.categoryTag,
        image: art.image,
        altText: art.altText,
        relatedProductIds: art.relatedProductIds,
        status: art.status,
        readingTimeMinutes: art.readingTimeMinutes,
        publishedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}
