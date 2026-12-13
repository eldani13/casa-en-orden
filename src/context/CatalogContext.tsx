import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { ADMIN_OWNER_EMAIL, auth, googleProvider } from '../lib/firebase';
import {
  fetchClickEvents,
  fetchPublicCatalog,
  fetchUserFavorites,
  recordClickEvent,
  recordVisitStat,
  setUserFavorite,
  syncInitialCatalogToFirestore,
} from '../lib/firestoreRepo';
import { SEED_ARTICLES, SEED_CATEGORIES, SEED_PRODUCTS } from '../data/seedData';
import type { Article, Category, ClickEvent, Product, RouteSEO } from '../types/catalog';

const LOCAL_FAVORITES_KEY = 'casa_en_orden_favorites_v1';
const LOCAL_CLICKS_KEY = 'casa_en_orden_session_clicks_v1';

interface CatalogContextValue {
  currentPath: string;
  navigate: (to: string) => void;
  updateSEO: (seo: RouteSEO) => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  categories: Category[];
  products: Product[];
  articles: Article[];
  loadingCatalog: boolean;
  catalogError: string | null;
  isFirestoreBacked: boolean;
  firestoreProductIds: Set<string>;
  refreshCatalog: () => Promise<void>;
  syncSeedToFirestore: () => Promise<void>;
  clickEvents: ClickEvent[];
  clickCountsByProduct: Record<string, number>;
  trackProductClick: (product: Product, sourcePage: string) => Promise<void>;
  favoriteIds: string[];
  toggleFavorite: (productId: string) => Promise<void>;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

function readLocalFavorites(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function readLocalClicks(): ClickEvent[] {
  try {
    const raw = localStorage.getItem(LOCAL_CLICKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const p = window.location.pathname || '/';
    return p === '' ? '/' : p;
  });
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [articles, setArticles] = useState<Article[]>(SEED_ARTICLES);
  const [firestoreProductIds, setFirestoreProductIds] = useState<Set<string>>(new Set());
  const [isFirestoreBacked, setIsFirestoreBacked] = useState(false);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [clickEvents, setClickEvents] = useState<ClickEvent[]>(() => readLocalClicks());
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => readLocalFavorites());
  const [searchQuery, setSearchQuery] = useState('');

  const isAdmin = useMemo(() => {
    return Boolean(
      user &&
        user.emailVerified &&
        user.email &&
        user.email.toLowerCase() === ADMIN_OWNER_EMAIL.toLowerCase()
    );
  }, [user]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const normalized = to.startsWith('/') ? to : `/${to}`;
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
      setCurrentPath(normalized);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const updateSEO = useCallback((seo: RouteSEO) => {
    document.title = seo.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', seo.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', seo.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', seo.description);
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) twTitle.setAttribute('content', seo.title);
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) twDesc.setAttribute('content', seo.description);

    const canonicalHref = `${window.location.origin}${window.location.pathname || '/'}`;
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', canonicalHref);
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', canonicalHref);
    const robotsEl = document.querySelector('meta[name="robots"]');
    if (robotsEl) {
      robotsEl.setAttribute(
        'content',
        window.location.pathname.startsWith('/admin') ? 'noindex, nofollow' : 'index, follow'
      );
    }
  }, []);

  const refreshCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    setCatalogError(null);
    try {
      const [catalog, clicks] = await Promise.all([
        fetchPublicCatalog(isAdmin),
        fetchClickEvents().catch(() => [] as ClickEvent[]),
      ]);

      const hasFirestoreProducts = catalog.products.length > 0;
      const hasFirestoreCategories = catalog.categories.length > 0;
      const hasFirestoreArticles = catalog.articles.length > 0;

      setFirestoreProductIds(catalog.firestoreProductIds);
      setIsFirestoreBacked(hasFirestoreProducts || hasFirestoreCategories || hasFirestoreArticles);

      setCategories(hasFirestoreCategories ? catalog.categories : SEED_CATEGORIES);
      setProducts(hasFirestoreProducts ? catalog.products : SEED_PRODUCTS);
      setArticles(hasFirestoreArticles ? catalog.articles : SEED_ARTICLES);

      if (clicks.length > 0) {
        setClickEvents(clicks);
      }
    } catch (err) {
      setCatalogError(err instanceof Error ? err.message : 'No se pudo cargar el catálogo.');
      setCategories(SEED_CATEGORIES);
      setProducts(SEED_PRODUCTS);
      setArticles(SEED_ARTICLES);
    } finally {
      setLoadingCatalog(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authReady) return;
    refreshCatalog();
  }, [authReady, refreshCatalog]);

  useEffect(() => {
    if (!authReady || !user) return;
    fetchUserFavorites(user.uid)
      .then((remoteFavs) => {
        if (remoteFavs.length > 0) {
          setFavoriteIds((prev) => {
            const merged = Array.from(new Set([...prev, ...remoteFavs]));
            localStorage.setItem(LOCAL_FAVORITES_KEY, JSON.stringify(merged));
            return merged;
          });
        }
      })
      .catch(() => {
        // Fallback silently to local favorites if user profile read fails
      });
  }, [authReady, user]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (currentPath !== '/admin') {
        recordVisitStat(currentPath).catch(() => {
          // Non-blocking anonymous visit telemetry
        });
        const w = window as unknown as { gtag?: (...args: unknown[]) => void };
        if (typeof w.gtag === 'function') {
          w.gtag('event', 'page_view', {
            page_path: currentPath,
            page_title: document.title,
          });
        }
      }
    }, 600);
    return () => window.clearTimeout(timer);
  }, [currentPath]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const syncSeedToFirestore = useCallback(async () => {
    await syncInitialCatalogToFirestore(SEED_CATEGORIES, SEED_PRODUCTS, SEED_ARTICLES);
    await refreshCatalog();
  }, [refreshCatalog]);

  const trackProductClick = useCallback(
    async (product: Product, sourcePage: string) => {
      const event: ClickEvent = {
        productId: product.id,
        productSlug: product.slug,
        store: product.store,
        sourcePage,
        createdAt: new Date().toISOString(),
      };
      setClickEvents((prev) => {
        const next = [event, ...prev].slice(0, 200);
        try {
          localStorage.setItem(LOCAL_CLICKS_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });

      const w = window as unknown as { gtag?: (...args: unknown[]) => void };
      if (typeof w.gtag === 'function') {
        w.gtag('event', 'affiliate_click', {
          product_id: product.id,
          product_name: product.name,
          store: product.store,
          source_page: sourcePage,
        });
      }

      if (firestoreProductIds.has(product.id)) {
        try {
          await recordClickEvent({
            productId: product.id,
            productSlug: product.slug,
            store: product.store,
            sourcePage,
          });
        } catch {
          // Non-blocking analytics log
        }
      }
    },
    [firestoreProductIds]
  );

  const clickCountsByProduct = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const evt of clickEvents) {
      counts[evt.productId] = (counts[evt.productId] || 0) + 1;
    }
    return counts;
  }, [clickEvents]);

  const toggleFavorite = useCallback(
    async (productId: string) => {
      const exists = favoriteIds.includes(productId);
      const next = exists ? favoriteIds.filter((id) => id !== productId) : [...favoriteIds, productId];
      setFavoriteIds(next);
      try {
        localStorage.setItem(LOCAL_FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      if (user && firestoreProductIds.has(productId)) {
        try {
          await setUserFavorite(user.uid, productId, !exists);
        } catch {
          // Non-blocking remote sync
        }
      }
    },
    [favoriteIds, user, firestoreProductIds]
  );

  const value: CatalogContextValue = {
    currentPath,
    navigate,
    updateSEO,
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    logout,
    categories,
    products,
    articles,
    loadingCatalog,
    catalogError,
    isFirestoreBacked,
    firestoreProductIds,
    refreshCatalog,
    syncSeedToFirestore,
    clickEvents,
    clickCountsByProduct,
    trackProductClick,
    favoriteIds,
    toggleFavorite,
    searchQuery,
    setSearchQuery,
  };

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog debe usarse dentro de CatalogProvider');
  return ctx;
}
