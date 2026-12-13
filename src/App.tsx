import { CookieBanner } from './components/CookieBanner';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { CatalogProvider, useCatalog } from './context/CatalogContext';
import { AdminPanelPage } from './pages/AdminPanelPage';
import { ArticleDetailPage, BlogPage } from './pages/BlogPage';
import { CategoryPage } from './pages/CategoryPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { HomePage } from './pages/HomePage';
import { ContactoPage, LegalPage, NosotrosPage } from './pages/InfoAndLegalPages';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { SearchPage } from './pages/SearchPage';
import type { CategorySlug } from './types/catalog';

const CATEGORY_SLUGS: CategorySlug[] = [
  'organizacion',
  'cocina',
  'decoracion',
  'dormitorio',
  'bano',
  'limpieza',
  'iluminacion',
];

function AppRouter() {
  const { currentPath, navigate } = useCatalog();
  const cleanPath = currentPath.replace(/\/+$/, '') || '/';

  if (cleanPath === '/') {
    return <HomePage />;
  }

  const maybeCategory = cleanPath.slice(1) as CategorySlug;
  if (CATEGORY_SLUGS.includes(maybeCategory)) {
    return <CategoryPage categorySlug={maybeCategory} />;
  }

  if (cleanPath === '/ofertas') {
    return <CategoryPage offersOnly />;
  }

  if (cleanPath === '/blog') {
    return <BlogPage />;
  }

  if (cleanPath.startsWith('/blog/')) {
    const slug = cleanPath.slice('/blog/'.length);
    return <ArticleDetailPage slug={slug} />;
  }

  if (cleanPath.startsWith('/producto/')) {
    const slug = cleanPath.slice('/producto/'.length);
    return <ProductDetailPage slug={slug} />;
  }

  if (cleanPath === '/buscar') {
    return <SearchPage />;
  }

  if (cleanPath === '/favoritos') {
    return <FavoritesPage />;
  }

  if (cleanPath === '/nosotros') {
    return <NosotrosPage />;
  }

  if (cleanPath === '/contacto') {
    return <ContactoPage />;
  }

  if (cleanPath === '/privacidad') {
    return <LegalPage type="privacidad" />;
  }

  if (cleanPath === '/cookies') {
    return <LegalPage type="cookies" />;
  }

  if (cleanPath === '/terminos') {
    return <LegalPage type="terminos" />;
  }

  if (cleanPath === '/aviso-afiliados') {
    return <LegalPage type="aviso-afiliados" />;
  }

  if (cleanPath === '/admin') {
    return <AdminPanelPage />;
  }

  return (
    <div className="max-w-[680px] mx-auto px-4 py-20 text-center">
      <div className="bg-white border border-[#DED1BF] rounded-2xl p-10">
        <p className="text-xs uppercase tracking-[0.16em] text-[#9A8066] mb-2">Error 404</p>
        <h1 className="font-serif text-3xl font-semibold text-[#383A34] mb-3">
          Página no encontrada
        </h1>
        <p className="text-sm text-[#383A34]/75 mb-6">
          La dirección que buscas no existe o fue movida. Regresa al inicio para seguir descubriendo ideas para tu hogar.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-6 py-2.5 bg-[#687565] text-white text-xs font-medium rounded-lg hover:bg-[#576354] cursor-pointer"
        >
          Ir al inicio
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CatalogProvider>
        <div className="min-h-screen flex flex-col bg-[#F5F0E8] text-[#383A34]">
          <Header />
          <main className="flex-1">
            <AppRouter />
          </main>
          <Footer />
          <CookieBanner />
        </div>
      </CatalogProvider>
    </ErrorBoundary>
  );
}
