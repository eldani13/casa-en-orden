import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Check,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  Globe,
  LogOut,
  Mail,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Tag,
  Trash2,
  Upload,
} from 'lucide-react';
import { MediaFrame } from '../components/MediaFrame';
import { useCatalog } from '../context/CatalogContext';
import {
  deleteArticleById,
  deleteProductById,
  fetchAdminDashboardRecords,
  markContactMessageStatus,
  upsertArticle,
  upsertCategory,
  upsertProduct,
} from '../lib/firestoreRepo';
import { formatCOP, formatDateCO, generateSafeId, slugify } from '../lib/utils';
import type {
  Article,
  Category,
  CategorySlug,
  ContactMessage,
  NewsletterSubscriber,
  Product,
  ProductStatus,
  VisitStat,
} from '../types/catalog';

type AdminTab = 'productos' | 'categorias' | 'blog' | 'ofertas' | 'analitica' | 'comunidad' | 'seo';

interface SeoStatusInfo {
  baseUrl: string;
  gaConfigured: boolean;
  searchConsoleConfigured: boolean;
  sitemapUrl: string;
  robotsUrl: string;
}

function createEmptyProduct(): Product {
  const now = new Date().toISOString();
  return {
    id: generateSafeId('prod'),
    name: '',
    slug: '',
    shortDescription: '',
    description: '',
    categorySlug: 'organizacion',
    categoryName: 'Organización',
    image: '/src/assets/images/cat_organizacion_1797183994143.jpg',
    gallery: ['/src/assets/images/cat_organizacion_1797183994143.jpg'],
    price: null,
    previousPrice: null,
    currency: 'COP',
    store: 'Mercado Libre Colombia',
    affiliateUrl: '',
    status: 'published',
    isDemo: false,
    isFeatured: true,
    isOffer: false,
    offerValidUntil: null,
    recommendationTag: 'Recomendado',
    benefits: [''],
    features: [''],
    publishedAt: now,
    updatedAt: now,
  };
}

function createEmptyArticle(): Article {
  const now = new Date().toISOString();
  return {
    id: generateSafeId('art'),
    title: '',
    slug: '',
    excerpt: '',
    sections: [{ heading: 'Introducción', paragraphs: [''] }],
    seoTitle: '',
    seoDescription: '',
    categoryTag: 'Organización',
    image: '/src/assets/images/cat_organizacion_1797183994143.jpg',
    altText: 'Fotografía editorial de organización del hogar',
    relatedProductIds: [],
    status: 'published',
    readingTimeMinutes: 4,
    publishedAt: now,
    updatedAt: now,
  };
}

export function AdminPanelPage() {
  const {
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    logout,
    updateSEO,
    categories,
    products,
    articles,
    isFirestoreBacked,
    refreshCatalog,
    syncSeedToFirestore,
    clickEvents,
    clickCountsByProduct,
  } = useCatalog();

  const [tab, setTab] = useState<AdminTab>('productos');
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [isNewArticle, setIsNewArticle] = useState(false);

  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [visits, setVisits] = useState<VisitStat[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [seoStatus, setSeoStatus] = useState<SeoStatusInfo | null>(null);

  useEffect(() => {
    updateSEO({
      title: 'Panel Administrativo | CASA EN ORDEN',
      description: 'Gestión de productos, enlaces de afiliados, blog y analítica de CASA EN ORDEN.',
    });
  }, [updateSEO]);

  const loadAdminRecords = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingRecords(true);
    try {
      const data = await fetchAdminDashboardRecords();
      setSubscribers(data.subscribers);
      setMessages(data.messages);
      setVisits(data.visits);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Error cargando registros privados.');
    } finally {
      setLoadingRecords(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      loadAdminRecords();
      fetch('/api/seo-status')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data) setSeoStatus(data as SeoStatusInfo);
        })
        .catch(() => {});
    }
  }, [isAdmin, loadAdminRecords]);

  const notify = (msg: string) => {
    setErrorMessage(null);
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 5000);
  };

  const handleImageUpload = async (
    file: File,
    onUrl: (uploadedUrl: string) => void
  ) => {
    if (!user) return;
    if (file.size > 2 * 1024 * 1024) {
      setErrorMessage('La imagen debe pesar menos de 2 MB.');
      return;
    }
    setBusy(true);
    setErrorMessage(null);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
        reader.readAsDataURL(file);
      });
      const token = await user.getIdToken();
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ dataUrl }),
      });
      const body = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !body.url) {
        throw new Error(body.error || 'Error subiendo imagen.');
      }
      onUrl(body.url);
      notify('Imagen subida correctamente al servidor.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Error al subir la imagen.');
    } finally {
      setBusy(false);
    }
  };

  const handleSyncCatalog = async () => {
    setBusy(true);
    setErrorMessage(null);
    try {
      await syncSeedToFirestore();
      notify('Catálogo inicial sincronizado en Firestore.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'No se pudo sincronizar el catálogo.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setBusy(true);
    setErrorMessage(null);
    try {
      const cat = categories.find((c) => c.slug === editingProduct.categorySlug);
      await upsertProduct(
        {
          ...editingProduct,
          categoryName: cat?.name || editingProduct.categoryName,
          slug: editingProduct.slug || slugify(editingProduct.name),
        },
        isNewProduct
      );
      setEditingProduct(null);
      await refreshCatalog();
      notify(isNewProduct ? 'Producto creado en Firestore.' : 'Producto actualizado correctamente.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Error guardando el producto.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setBusy(true);
    try {
      await deleteProductById(id);
      await refreshCatalog();
      notify('Producto eliminado.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'No se pudo eliminar el producto.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    setBusy(true);
    try {
      await upsertCategory(editingCategory);
      setEditingCategory(null);
      await refreshCatalog();
      notify('Categoría guardada.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Error guardando categoría.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle) return;
    setBusy(true);
    try {
      await upsertArticle(
        {
          ...editingArticle,
          slug: editingArticle.slug || slugify(editingArticle.title),
          seoTitle: editingArticle.seoTitle || `${editingArticle.title} | CASA EN ORDEN`,
          seoDescription: editingArticle.seoDescription || editingArticle.excerpt,
        },
        isNewArticle
      );
      setEditingArticle(null);
      await refreshCatalog();
      notify(isNewArticle ? 'Artículo publicado en Firestore.' : 'Artículo actualizado.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Error guardando artículo.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteArticle = async (id: string) => {
    setBusy(true);
    try {
      await deleteArticleById(id);
      await refreshCatalog();
      notify('Artículo eliminado.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Error eliminando artículo.');
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadBackup = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      categories,
      products,
      articles,
      subscribersCount: subscribers.length,
      clickEventsCount: clickEvents.length,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `casa-en-orden-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadSubscribersCsv = () => {
    const rows = [
      ['Correo', 'Nombre', 'Origen', 'Fecha'].join(','),
      ...subscribers.map((s) =>
        [
          `"${s.email.replace(/"/g, '""')}"`,
          `"${(s.name || '').replace(/"/g, '""')}"`,
          `"${s.source}"`,
          `"${s.createdAt}"`,
        ].join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `suscriptores-casa-en-orden-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const offerProducts = useMemo(() => products.filter((p) => p.isOffer), [products]);

  if (!authReady) {
    return (
      <div className="max-w-[920px] mx-auto px-4 py-16 text-center text-sm text-[#383A34]/75">
        Verificando sesión...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-[540px] mx-auto px-4 py-16">
        <div className="bg-white border border-[#DED1BF] rounded-2xl p-8 text-center">
          <p className="text-xs uppercase tracking-[0.16em] text-[#9A8066] mb-2">Administración</p>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#383A34] mb-3">
            Panel de gestión CASA EN ORDEN
          </h1>
          <p className="text-sm text-[#383A34]/80 leading-relaxed mb-6">
            Inicia sesión con la cuenta Google autorizada para crear productos, actualizar enlaces de afiliados, publicar artículos y consultar estadísticas.
          </p>
          <button
            type="button"
            onClick={() => signInWithGoogle()}
            className="w-full py-3 px-5 bg-[#687565] text-white text-sm font-medium rounded-lg hover:bg-[#576354] transition-colors cursor-pointer"
          >
            Iniciar sesión con Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-[560px] mx-auto px-4 py-16">
        <div className="bg-white border border-[#DED1BF] rounded-2xl p-8 text-center">
          <h1 className="font-serif text-2xl font-semibold text-[#383A34] mb-2">
            Acceso restringido
          </h1>
          <p className="text-sm text-[#383A34]/80 mb-6">
            La cuenta <span className="font-medium">{user.email}</span> no tiene permisos administrativos para editar el catálogo de CASA EN ORDEN.
          </p>
          <button
            type="button"
            onClick={() => logout()}
            className="px-5 py-2.5 border border-[#DED1BF] rounded-lg text-xs font-medium text-[#383A34] hover:border-[#687565] cursor-pointer"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Encabezado Admin */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-[#DED1BF]">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#9A8066] mb-1">CMS y analítica</p>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#383A34]">
            Panel administrativo
          </h1>
          <p className="text-xs text-[#383A34]/75 mt-1">
            Sesión activa: {user.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-[#DED1BF] rounded-lg text-[#383A34] hover:border-[#687565] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#687565]" />
            <span>Copia de seguridad</span>
          </button>
          <button
            type="button"
            onClick={() => {
              refreshCatalog();
              loadAdminRecords();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-[#DED1BF] rounded-lg text-[#383A34] hover:border-[#687565] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#687565]" />
            <span>Actualizar</span>
          </button>
          <button
            type="button"
            onClick={() => logout()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-[#DED1BF] rounded-lg text-[#383A34] hover:border-[#8C3B2B] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Salir</span>
          </button>
        </div>
      </div>

      {/* Banner de sincronización inicial */}
      {!isFirestoreBacked && (
        <div className="mb-6 bg-white border border-[#9A8066] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#383A34]">
              Base de datos Firestore lista para inicializar
            </p>
            <p className="text-xs text-[#383A34]/80 mt-1">
              Actualmente estás viendo los 12 productos demostrativos, 7 categorías y 5 artículos locales. Sincronízalos en Firestore para editarlos, crear nuevos y registrar clics reales.
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={handleSyncCatalog}
            className="px-5 py-2.5 bg-[#687565] text-white text-xs font-medium rounded-lg hover:bg-[#576354] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {busy ? 'Sincronizando...' : 'Sincronizar catálogo inicial'}
          </button>
        </div>
      )}

      {statusMessage && (
        <div className="mb-5 p-3.5 bg-[#687565]/10 border border-[#687565]/40 rounded-lg text-xs font-medium text-[#383A34] flex items-center gap-2">
          <Check className="w-4 h-4 text-[#687565]" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="mb-5 p-3.5 bg-[#8C3B2B]/10 border border-[#8C3B2B]/40 rounded-lg text-xs font-medium text-[#8C3B2B]">
          {errorMessage}
        </div>
      )}

      {/* Navegación por pestañas */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        {[
          { id: 'productos', label: 'Productos', icon: Package },
          { id: 'categorias', label: 'Categorías', icon: FolderOpen },
          { id: 'blog', label: 'Blog', icon: FileText },
          { id: 'ofertas', label: 'Ofertas', icon: Tag },
          { id: 'analitica', label: 'Estadísticas', icon: BarChart3 },
          { id: 'comunidad', label: 'Suscriptores y mensajes', icon: Mail },
          { id: 'seo', label: 'Google y SEO', icon: Globe },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as AdminTab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#687565] text-white border-[#687565]'
                  : 'bg-white text-[#383A34] border-[#DED1BF] hover:border-[#9A8066]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PRODUCTOS */}
      {tab === 'productos' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-xl font-semibold text-[#383A34]">
              Catálogo de productos ({products.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setIsNewProduct(true);
                setEditingProduct(createEmptyProduct());
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#687565] text-white text-xs font-medium rounded-lg hover:bg-[#576354] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Crear producto</span>
            </button>
          </div>

          {editingProduct && (
            <form
              onSubmit={handleSaveProduct}
              className="bg-white border border-[#687565] rounded-2xl p-6 space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#DED1BF]">
                <h3 className="font-serif text-lg font-semibold text-[#383A34]">
                  {isNewProduct ? 'Nuevo producto' : `Editando: ${editingProduct.name}`}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="text-xs text-[#9A8066] hover:text-[#383A34] cursor-pointer"
                >
                  Cancelar
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Nombre *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        name: e.target.value,
                        slug: isNewProduct ? slugify(e.target.value) : editingProduct.slug,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Slug URL *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.slug}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, slug: slugify(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Categoría *</label>
                  <select
                    value={editingProduct.categorySlug}
                    onChange={(e) => {
                      const slug = e.target.value as CategorySlug;
                      const cat = categories.find((c) => c.slug === slug);
                      setEditingProduct({
                        ...editingProduct,
                        categorySlug: slug,
                        categoryName: cat?.name || slug,
                      });
                    }}
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Tienda de destino *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.store}
                    onChange={(e) => setEditingProduct({ ...editingProduct, store: e.target.value })}
                    placeholder="Mercado Libre Colombia / Hotmart"
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-medium mb-1">
                    URL de afiliado real (https://... o vacío si es demo)
                  </label>
                  <input
                    type="url"
                    value={editingProduct.affiliateUrl}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, affiliateUrl: e.target.value })
                    }
                    placeholder="https://..."
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Precio COP (opcional)</label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.price ?? ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    placeholder="Ej: 89900"
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Precio anterior COP (opcional)</label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.previousPrice ?? ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        previousPrice: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Estado</label>
                  <select
                    value={editingProduct.status}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        status: e.target.value as ProductStatus,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg bg-white"
                  >
                    <option value="published">Publicado</option>
                    <option value="demo">Demo / Prueba</option>
                    <option value="draft">Borrador</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Descripción breve *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.shortDescription}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, shortDescription: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Etiqueta de recomendación</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.recommendationTag}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, recommendationTag: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Descripción completa *</label>
                <textarea
                  rows={3}
                  required
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Imagen principal (URL o subir)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={editingProduct.image}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, image: e.target.value })
                      }
                      className="flex-1 px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#F5F0E8] border border-[#DED1BF] rounded-lg text-xs font-medium cursor-pointer hover:border-[#687565]">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Subir</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/avif"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleImageUpload(file, (url) =>
                              setEditingProduct((prev) =>
                                prev ? { ...prev, image: url, gallery: [url, ...prev.gallery.filter((g) => g !== url)].slice(0, 6) } : null
                              )
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Vigencia de oferta (opcional)</label>
                  <input
                    type="text"
                    value={editingProduct.offerValidUntil || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        offerValidUntil: e.target.value || null,
                      })
                    }
                    placeholder="Ej: 31 de diciembre de 2026"
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Beneficios (uno por línea)</label>
                  <textarea
                    rows={3}
                    value={editingProduct.benefits.join('\n')}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        benefits: e.target.value.split('\n'),
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Características (una por línea)</label>
                  <textarea
                    rows={3}
                    value={editingProduct.features.join('\n')}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        features: e.target.value.split('\n'),
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.isFeatured}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })
                    }
                    className="accent-[#687565]"
                  />
                  <span>Destacado en portada</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.isOffer}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isOffer: e.target.checked })
                    }
                    className="accent-[#687565]"
                  />
                  <span>Mostrar en Ofertas</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.isDemo}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isDemo: e.target.checked })
                    }
                    className="accent-[#687565]"
                  />
                  <span>Marcar como producto demo</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#DED1BF]">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 text-xs border border-[#DED1BF] rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 bg-[#687565] text-white text-xs font-medium rounded-lg hover:bg-[#576354] cursor-pointer"
                >
                  {busy ? 'Guardando...' : 'Guardar producto'}
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-[#DED1BF] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#F5F0E8] border-b border-[#DED1BF] text-xs text-[#9A8066]">
                  <tr>
                    <th className="py-3 px-4 font-medium">Producto</th>
                    <th className="py-3 px-4 font-medium">Categoría</th>
                    <th className="py-3 px-4 font-medium">Tienda</th>
                    <th className="py-3 px-4 font-medium">Precio</th>
                    <th className="py-3 px-4 font-medium">Clics</th>
                    <th className="py-3 px-4 font-medium">Estado</th>
                    <th className="py-3 px-4 font-medium text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DED1BF]/70">
                  {products.map((prod) => (
                    <tr key={prod.id} className="hover:bg-[#F5F0E8]/40">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-9 rounded overflow-hidden border border-[#DED1BF] shrink-0">
                            <MediaFrame src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-[#383A34] truncate max-w-[240px]">{prod.name}</p>
                            <p className="text-[11px] text-[#9A8066] font-mono truncate max-w-[200px]">
                              {prod.id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs">{prod.categoryName}</td>
                      <td className="py-3 px-4 text-xs">{prod.store}</td>
                      <td className="py-3 px-4 text-xs tabular-nums">{formatCOP(prod.price)}</td>
                      <td className="py-3 px-4 text-xs font-mono tabular-nums">
                        {clickCountsByProduct[prod.id] || 0}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {prod.status === 'published' ? 'Publicado' : prod.status === 'demo' ? 'Demo' : 'Borrador'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setIsNewProduct(false);
                              setEditingProduct(prod);
                            }}
                            aria-label={`Editar ${prod.name}`}
                            className="p-1.5 text-[#687565] hover:bg-[#F5F0E8] rounded cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(prod.id)}
                            aria-label={`Eliminar ${prod.name}`}
                            className="p-1.5 text-[#8C3B2B] hover:bg-[#F5F0E8] rounded cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CATEGORÍAS */}
      {tab === 'categorias' && (
        <div className="space-y-6">
          <h2 className="font-serif text-xl font-semibold text-[#383A34]">
            Categorías del hogar ({categories.length})
          </h2>

          {editingCategory && (
            <form onSubmit={handleSaveCategory} className="bg-white border border-[#687565] rounded-2xl p-6 space-y-4">
              <h3 className="font-serif text-lg font-semibold">Editando: {editingCategory.name}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Nombre</label>
                  <input
                    type="text"
                    required
                    value={editingCategory.name}
                    onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Título SEO</label>
                  <input
                    type="text"
                    required
                    value={editingCategory.seoTitle}
                    onChange={(e) => setEditingCategory({ ...editingCategory, seoTitle: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Descripción visible</label>
                <textarea
                  rows={2}
                  required
                  value={editingCategory.description}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Meta descripción SEO</label>
                <input
                  type="text"
                  required
                  value={editingCategory.seoDescription}
                  onChange={(e) =>
                    setEditingCategory({ ...editingCategory, seoDescription: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="px-4 py-2 text-xs border border-[#DED1BF] rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 bg-[#687565] text-white text-xs font-medium rounded-lg cursor-pointer"
                >
                  Guardar categoría
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <div key={cat.id} className="bg-white border border-[#DED1BF] rounded-xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-serif text-lg font-medium text-[#383A34]">{cat.name}</h3>
                    <span className="text-xs font-mono text-[#9A8066]">/{cat.slug}</span>
                  </div>
                  <p className="text-xs text-[#383A34]/75 leading-relaxed">{cat.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingCategory(cat)}
                  className="self-start inline-flex items-center gap-1.5 text-xs font-medium text-[#687565] hover:underline cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Editar descripción y SEO</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: BLOG */}
      {tab === 'blog' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-xl font-semibold text-[#383A34]">
              Artículos editoriales ({articles.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setIsNewArticle(true);
                setEditingArticle(createEmptyArticle());
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#687565] text-white text-xs font-medium rounded-lg hover:bg-[#576354] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Publicar artículo</span>
            </button>
          </div>

          {editingArticle && (
            <form onSubmit={handleSaveArticle} className="bg-white border border-[#687565] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#DED1BF]">
                <h3 className="font-serif text-lg font-semibold">
                  {isNewArticle ? 'Nuevo artículo' : `Editando: ${editingArticle.title}`}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingArticle(null)}
                  className="text-xs text-[#9A8066] cursor-pointer"
                >
                  Cancelar
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Título H1 *</label>
                  <input
                    type="text"
                    required
                    value={editingArticle.title}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        title: e.target.value,
                        slug: isNewArticle ? slugify(e.target.value) : editingArticle.slug,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Slug URL *</label>
                  <input
                    type="text"
                    required
                    value={editingArticle.slug}
                    onChange={(e) =>
                      setEditingArticle({ ...editingArticle, slug: slugify(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Categoría editorial</label>
                  <input
                    type="text"
                    required
                    value={editingArticle.categoryTag}
                    onChange={(e) => setEditingArticle({ ...editingArticle, categoryTag: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Estado</label>
                  <select
                    value={editingArticle.status}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        status: e.target.value === 'draft' ? 'draft' : 'published',
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg bg-white"
                  >
                    <option value="published">Publicado</option>
                    <option value="draft">Borrador</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Resumen / Excerpt *</label>
                <textarea
                  rows={2}
                  required
                  value={editingArticle.excerpt}
                  onChange={(e) => setEditingArticle({ ...editingArticle, excerpt: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Imagen de portada</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={editingArticle.image}
                      onChange={(e) => setEditingArticle({ ...editingArticle, image: e.target.value })}
                      className="flex-1 px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#F5F0E8] border border-[#DED1BF] rounded-lg text-xs font-medium cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Subir</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/avif"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleImageUpload(file, (url) =>
                              setEditingArticle((prev) => (prev ? { ...prev, image: url } : null))
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Texto alternativo (ALT) *</label>
                  <input
                    type="text"
                    required
                    value={editingArticle.altText}
                    onChange={(e) => setEditingArticle({ ...editingArticle, altText: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Contenido principal (sección H2 + párrafos)</label>
                <input
                  type="text"
                  value={editingArticle.sections[0]?.heading || ''}
                  onChange={(e) => {
                    const next = [...editingArticle.sections];
                    next[0] = {
                      heading: e.target.value,
                      paragraphs: next[0]?.paragraphs || [''],
                    };
                    setEditingArticle({ ...editingArticle, sections: next });
                  }}
                  placeholder="Subtítulo de sección"
                  className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg mb-2"
                />
                <textarea
                  rows={4}
                  value={(editingArticle.sections[0]?.paragraphs || []).join('\n\n')}
                  onChange={(e) => {
                    const next = [...editingArticle.sections];
                    next[0] = {
                      heading: next[0]?.heading || 'Guía práctica',
                      paragraphs: e.target.value.split('\n\n').filter(Boolean),
                    };
                    setEditingArticle({ ...editingArticle, sections: next });
                  }}
                  placeholder="Redacta los párrafos del artículo..."
                  className="w-full px-3 py-2 text-sm border border-[#DED1BF] rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingArticle(null)}
                  className="px-4 py-2 text-xs border border-[#DED1BF] rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 bg-[#687565] text-white text-xs font-medium rounded-lg cursor-pointer"
                >
                  Guardar artículo
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {articles.map((art) => (
              <div
                key={art.id}
                className="bg-white border border-[#DED1BF] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#9A8066] mb-1">
                    {art.categoryTag} · {art.status === 'published' ? 'Publicado' : 'Borrador'}
                  </p>
                  <h3 className="font-serif text-base font-medium text-[#383A34] truncate">{art.title}</h3>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewArticle(false);
                      setEditingArticle(art);
                    }}
                    className="px-3 py-1.5 text-xs border border-[#DED1BF] rounded-lg hover:border-[#687565] cursor-pointer"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteArticle(art.id)}
                    className="px-3 py-1.5 text-xs border border-[#DED1BF] text-[#8C3B2B] rounded-lg hover:border-[#8C3B2B] cursor-pointer"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: OFERTAS */}
      {tab === 'ofertas' && (
        <div className="bg-white border border-[#DED1BF] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#383A34]">
                Administración de ofertas verificadas ({offerProducts.length})
              </h2>
              <p className="text-xs text-[#383A34]/75 mt-1">
                Activa o edita cualquier producto en la pestaña Productos para asignarle precio verificado, precio anterior y vigencia real.
              </p>
            </div>
          </div>

          {offerProducts.length > 0 ? (
            <div className="divide-y divide-[#DED1BF]">
              {offerProducts.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-sm text-[#383A34]">{item.name}</p>
                    <p className="text-xs text-[#9A8066]">
                      {item.store} · Vigencia: {item.offerValidUntil || 'Sin fecha'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold tabular-nums">{formatCOP(item.price)}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewProduct(false);
                        setEditingProduct(item);
                        setTab('productos');
                      }}
                      className="text-xs text-[#687565] underline cursor-pointer"
                    >
                      Editar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#383A34]/75 py-4">
              Ningún producto está marcado como oferta verificada actualmente.
            </p>
          )}
        </div>
      )}

      {/* TAB 5: ANALÍTICA */}
      {tab === 'analitica' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#DED1BF] rounded-xl p-5">
              <p className="text-xs text-[#9A8066] mb-1">Clics en enlaces</p>
              <p className="font-serif text-2xl font-semibold tabular-nums text-[#383A34]">
                {clickEvents.length}
              </p>
            </div>
            <div className="bg-white border border-[#DED1BF] rounded-xl p-5">
              <p className="text-xs text-[#9A8066] mb-1">Visitas registradas</p>
              <p className="font-serif text-2xl font-semibold tabular-nums text-[#383A34]">
                {loadingRecords ? '...' : visits.length}
              </p>
            </div>
            <div className="bg-white border border-[#DED1BF] rounded-xl p-5">
              <p className="text-xs text-[#9A8066] mb-1">Suscriptores</p>
              <p className="font-serif text-2xl font-semibold tabular-nums text-[#383A34]">
                {loadingRecords ? '...' : subscribers.length}
              </p>
            </div>
            <div className="bg-white border border-[#DED1BF] rounded-xl p-5">
              <p className="text-xs text-[#9A8066] mb-1">Mensajes recibidos</p>
              <p className="font-serif text-2xl font-semibold tabular-nums text-[#383A34]">
                {loadingRecords ? '...' : messages.length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#DED1BF] rounded-2xl p-6">
              <h3 className="font-serif text-lg font-semibold text-[#383A34] mb-4">
                Clics recientes en productos
              </h3>
              {clickEvents.length > 0 ? (
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {clickEvents.slice(0, 20).map((evt, idx) => (
                    <div
                      key={evt.id || idx}
                      className="flex items-center justify-between gap-3 text-xs pb-2 border-b border-[#DED1BF]/60"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#383A34] truncate">{evt.productSlug}</p>
                        <p className="text-[#9A8066]">
                          {evt.store} · desde {evt.sourcePage}
                        </p>
                      </div>
                      <span className="font-mono text-[#383A34]/75 shrink-0">
                        {formatDateCO(evt.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#383A34]/75">Aún no se han registrado clics en productos.</p>
              )}
            </div>

            <div className="bg-white border border-[#DED1BF] rounded-2xl p-6">
              <h3 className="font-serif text-lg font-semibold text-[#383A34] mb-4">
                Últimas visitas registradas
              </h3>
              {visits.length > 0 ? (
                <div className="space-y-2.5 max-h-80 overflow-y-auto">
                  {visits.slice(0, 25).map((v, idx) => (
                    <div
                      key={v.id || idx}
                      className="flex items-center justify-between gap-3 text-xs pb-2 border-b border-[#DED1BF]/60"
                    >
                      <span className="font-mono text-[#383A34] truncate">{v.pagePath}</span>
                      <span className="text-[#9A8066] shrink-0">{formatDateCO(v.createdAt)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#383A34]/75">Aún no hay visitas almacenadas en Firestore.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: SUSCRIPTORES Y MENSAJES */}
      {tab === 'comunidad' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#DED1BF] rounded-2xl p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="font-serif text-lg font-semibold text-[#383A34]">
                Suscriptores ({subscribers.length})
              </h3>
              <button
                type="button"
                onClick={handleDownloadSubscribersCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#DED1BF] rounded-lg hover:border-[#687565] cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Exportar CSV</span>
              </button>
            </div>
            {subscribers.length > 0 ? (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {subscribers.map((sub, i) => (
                  <div
                    key={sub.id || i}
                    className="flex items-center justify-between gap-3 text-xs pb-2 border-b border-[#DED1BF]/60"
                  >
                    <div>
                      <p className="font-medium text-[#383A34]">{sub.email}</p>
                      <p className="text-[#9A8066]">
                        {sub.name ? `${sub.name} · ` : ''}Origen: {sub.source}
                      </p>
                    </div>
                    <span className="text-[#383A34]/70">{formatDateCO(sub.createdAt)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#383A34]/75">Aún no hay suscriptores registrados.</p>
            )}
          </div>

          <div className="bg-white border border-[#DED1BF] rounded-2xl p-6">
            <h3 className="font-serif text-lg font-semibold text-[#383A34] mb-4">
              Mensajes de contacto ({messages.length})
            </h3>
            {messages.length > 0 ? (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {messages.map((msg) => (
                  <div key={msg.id} className="p-3.5 rounded-xl bg-[#F5F0E8]/60 border border-[#DED1BF] space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[#383A34]">{msg.subject}</p>
                        <p className="text-[11px] text-[#9A8066]">
                          {msg.name} ({msg.email})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!msg.id) return;
                          const nextStatus = msg.status === 'new' ? 'reviewed' : 'new';
                          await markContactMessageStatus(msg.id, nextStatus);
                          loadAdminRecords();
                        }}
                        className="px-2.5 py-1 text-[11px] rounded border border-[#DED1BF] bg-white cursor-pointer"
                      >
                        {msg.status === 'new' ? 'Marcar leído' : 'Revisado'}
                      </button>
                    </div>
                    <p className="text-xs text-[#383A34]/85 leading-relaxed">{msg.message}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#383A34]/75">No hay mensajes recibidos todavía.</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 7: GOOGLE Y SEO */}
      {tab === 'seo' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#DED1BF] rounded-2xl p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-[#383A34]">
              Estado de indexación y métricas en Google
            </h2>
            <p className="text-sm text-[#383A34]/80 leading-relaxed">
              El servidor ya inyecta automáticamente título, descripción, etiqueta canonical y marcado Schema.org en cada ruta, además de generar el mapa del sitio dinámico para Googlebot.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-[#F5F0E8]/70 border border-[#DED1BF]">
                <p className="text-xs text-[#9A8066] mb-1">Sitemap XML</p>
                <p className="text-sm font-semibold text-[#383A34] mb-2">Activo y dinámico</p>
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#687565] underline inline-flex items-center gap-1"
                >
                  <span>Abrir /sitemap.xml</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="p-4 rounded-xl bg-[#F5F0E8]/70 border border-[#DED1BF]">
                <p className="text-xs text-[#9A8066] mb-1">Robots.txt</p>
                <p className="text-sm font-semibold text-[#383A34] mb-2">Configurado (index, follow)</p>
                <a
                  href="/robots.txt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#687565] underline inline-flex items-center gap-1"
                >
                  <span>Abrir /robots.txt</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="p-4 rounded-xl bg-[#F5F0E8]/70 border border-[#DED1BF]">
                <p className="text-xs text-[#9A8066] mb-1">Google Search Console</p>
                <p className="text-sm font-semibold text-[#383A34]">
                  {seoStatus?.searchConsoleConfigured ? 'Verificación cargada' : 'Pendiente de código'}
                </p>
                <p className="text-[11px] text-[#383A34]/75 mt-1">
                  Variable: <span className="font-mono">GOOGLE_SITE_VERIFICATION</span>
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F5F0E8]/70 border border-[#DED1BF]">
                <p className="text-xs text-[#9A8066] mb-1">Google Analytics 4 (GA4)</p>
                <p className="text-sm font-semibold text-[#383A34]">
                  {seoStatus?.gaConfigured ? 'Activo (G-...)' : 'Pendiente de ID'}
                </p>
                <p className="text-[11px] text-[#383A34]/75 mt-1">
                  Variable: <span className="font-mono">GA_MEASUREMENT_ID</span>
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#DED1BF] rounded-2xl p-6 space-y-4">
            <h3 className="font-serif text-lg font-semibold text-[#383A34]">
              Pasos para aparecer en Google y ver todas tus métricas
            </h3>
            <ol className="list-decimal pl-5 space-y-3 text-sm text-[#383A34]/85 leading-relaxed">
              <li>
                <strong>Crea tu propiedad en Google Analytics 4:</strong> entra a <span className="font-mono text-xs">analytics.google.com</span>, crea un flujo web para <span className="font-mono text-xs">https://casa-en-orden.ai.studio</span> y copia tu ID de medición (<span className="font-mono text-xs">G-XXXXXXXXXX</span>).
              </li>
              <li>
                <strong>Verifica el sitio en Google Search Console:</strong> entra a <span className="font-mono text-xs">search.google.com/search-console</span>, agrega el prefijo <span className="font-mono text-xs">https://casa-en-orden.ai.studio/</span>, elige el método <em>Etiqueta HTML</em> y copia únicamente el código dentro de <span className="font-mono text-xs">content="..."</span>.
              </li>
              <li>
                <strong>Agrega las variables en Cloud Run (o en Secretos de AI Studio antes de redeploy):</strong> define <span className="font-mono text-xs">SITE_URL=https://casa-en-orden.ai.studio</span>, <span className="font-mono text-xs">GA_MEASUREMENT_ID</span> y <span className="font-mono text-xs">GOOGLE_SITE_VERIFICATION</span> y vuelve a publicar la revisión.
              </li>
              <li>
                <strong>Envía tu Sitemap:</strong> en Search Console, ve a <em>Sitemaps</em> y envía <span className="font-mono text-xs">https://casa-en-orden.ai.studio/sitemap.xml</span> para que Google comience a indexar categorías, artículos y productos.
              </li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
