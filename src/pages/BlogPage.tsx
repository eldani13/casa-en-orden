import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { MediaFrame } from '../components/MediaFrame';
import { NewsletterSection } from '../components/NewsletterSection';
import { ProductCard } from '../components/ProductCard';
import { useCatalog } from '../context/CatalogContext';
import { formatDateCO } from '../lib/utils';

export function BlogPage() {
  const { navigate, updateSEO, articles } = useCatalog();
  const [selectedTag, setSelectedTag] = useState<string>('Todos');

  useEffect(() => {
    updateSEO({
      title: 'Blog e ideas para el hogar | CASA EN ORDEN',
      description:
        'Guías prácticas sobre organizadores para cocina, apartamentos pequeños, decoración económica y orden en casa.',
    });
  }, [updateSEO]);

  const published = useMemo(
    () => articles.filter((a) => a.status === 'published'),
    [articles]
  );

  const tags = useMemo(
    () => ['Todos', ...Array.from(new Set(published.map((a) => a.categoryTag)))],
    [published]
  );

  const filtered = useMemo(
    () => (selectedTag === 'Todos' ? published : published.filter((a) => a.categoryTag === selectedTag)),
    [published, selectedTag]
  );

  return (
    <div>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#9A8066] mb-5">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="hover:text-[#383A34]"
          >
            Inicio
          </a>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#383A34] font-medium">Blog</span>
        </nav>

        <div className="max-w-2xl mb-8">
          <p className="text-xs uppercase tracking-[0.16em] text-[#9A8066] mb-2">Inspiración y guías</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#383A34] mb-3">
            Pequeñas ideas, grandes cambios.
          </h1>
          <p className="text-sm sm:text-base text-[#383A34]/80 leading-relaxed">
            Artículos prácticos sobre organización de cocinas pequeñas, aprovechamiento de apartamentos, decoración accesible y orden diario.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pb-6 mb-8 border-b border-[#DED1BF]">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedTag === tag
                  ? 'bg-[#687565] text-white border-[#687565]'
                  : 'bg-white text-[#383A34] border-[#DED1BF] hover:border-[#9A8066]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((article) => (
            <article
              key={article.id}
              className="bg-white border border-[#DED1BF] rounded-xl overflow-hidden flex flex-col"
            >
              <a
                href={`/blog/${article.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/blog/${article.slug}`);
                }}
                className="aspect-[4/3] block overflow-hidden bg-[#EFE7DA]"
              >
                <MediaFrame
                  src={article.image}
                  alt={article.altText}
                  className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                />
              </a>
              <div className="p-5 flex flex-col flex-1">
                <div className="flex items-center gap-2 text-xs text-[#9A8066] mb-2">
                  <span>{article.categoryTag}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.readingTimeMinutes} min</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDateCO(article.publishedAt)}</span>
                </div>
                <h2 className="font-serif text-lg font-medium text-[#383A34] leading-snug mb-2">
                  <a
                    href={`/blog/${article.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/blog/${article.slug}`);
                    }}
                    className="hover:text-[#687565]"
                  >
                    {article.title}
                  </a>
                </h2>
                <p className="text-sm text-[#383A34]/75 leading-relaxed mb-4 flex-1">
                  {article.excerpt}
                </p>
                <a
                  href={`/blog/${article.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/blog/${article.slug}`);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#687565] hover:text-[#383A34]"
                >
                  Leer artículo
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>

      <NewsletterSection source="blog" />
    </div>
  );
}

export function ArticleDetailPage({ slug }: { slug: string }) {
  const { navigate, updateSEO, articles, products } = useCatalog();

  const article = useMemo(
    () => articles.find((a) => a.slug === slug && a.status === 'published'),
    [articles, slug]
  );

  useEffect(() => {
    if (article) {
      updateSEO({
        title: article.seoTitle || `${article.title} | CASA EN ORDEN`,
        description: article.seoDescription || article.excerpt,
        type: 'article',
      });
    }
  }, [article, updateSEO]);

  const relatedProducts = useMemo(() => {
    if (!article) return [];
    const byId = products.filter(
      (p) => article.relatedProductIds.includes(p.id) && p.status !== 'draft'
    );
    if (byId.length > 0) return byId;
    return products.filter((p) => p.status !== 'draft').slice(0, 4);
  }, [article, products]);

  if (!article) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="bg-white border border-[#DED1BF] rounded-2xl p-10 max-w-lg mx-auto">
          <h1 className="font-serif text-2xl font-semibold text-[#383A34] mb-3">
            Artículo no encontrado
          </h1>
          <p className="text-sm text-[#383A34]/75 mb-6">
            Este artículo no está disponible o ha sido movido. Explora nuestras guías publicadas en el blog.
          </p>
          <button
            type="button"
            onClick={() => navigate('/blog')}
            className="px-6 py-2.5 bg-[#687565] text-white text-xs font-medium rounded-lg hover:bg-[#576354] cursor-pointer"
          >
            Ir al blog
          </button>
        </div>
      </div>
    );
  }

  const schemaArticle = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.seoDescription || article.excerpt,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    inLanguage: 'es-CO',
    publisher: { '@type': 'Organization', name: 'CASA EN ORDEN' },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaArticle).replace(/</g, '\\u003c') }}
      />

      <article className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#9A8066] mb-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="hover:text-[#383A34]"
          >
            Inicio
          </a>
          <ChevronRight className="w-3.5 h-3.5" />
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              navigate('/blog');
            }}
            className="hover:text-[#383A34]"
          >
            Blog
          </a>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#383A34] font-medium truncate max-w-[260px] sm:max-w-none">
            {article.title}
          </span>
        </nav>

        <header className="mb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#9A8066] mb-3">
            <span>{article.categoryTag}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readingTimeMinutes} min de lectura</span>
            <span aria-hidden="true">·</span>
            <span>Publicado el {formatDateCO(article.publishedAt)}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#383A34] leading-[1.15] mb-4">
            {article.title}
          </h1>
          <p className="text-base sm:text-lg text-[#383A34]/80 leading-relaxed">
            {article.excerpt}
          </p>
        </header>

        <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden border border-[#DED1BF] bg-[#EFE7DA] mb-10">
          <MediaFrame
            src={article.image}
            alt={article.altText}
            priority
            className="w-full h-full object-cover"
          />
        </div>

        <div className="bg-white border border-[#DED1BF] rounded-2xl p-6 sm:p-10 space-y-8">
          {article.sections.map((section, idx) => (
            <section key={idx} className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#383A34]">
                {section.heading}
              </h2>
              {section.paragraphs.map((p, pIdx) => (
                <p key={pIdx} className="text-sm sm:text-base text-[#383A34]/85 leading-relaxed">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
      </article>

      {relatedProducts.length > 0 && (
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6 border-t border-[#DED1BF]">
          <h2 className="font-serif text-2xl font-semibold text-[#383A34] mb-2">
            Productos relacionados con esta guía
          </h2>
          <p className="text-sm text-[#383A34]/75 mb-6">
            Opciones prácticas vinculadas al tema de este artículo.
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {relatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} sourcePage={`/blog/${article.slug}`} />
            ))}
          </div>
        </section>
      )}

      <NewsletterSection source={`blog-${article.slug}`} />
    </div>
  );
}
