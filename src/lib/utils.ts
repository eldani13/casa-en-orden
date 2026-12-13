export const FIELD_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  slugPattern: /^[a-z0-9-]+$/,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  productNameMax: 140,
  shortDescMax: 260,
  descriptionMax: 2500,
  storeMax: 80,
  affiliateUrlMax: 1000,
  imageMax: 600,
  recommendationTagMax: 50,
  offerValidUntilMax: 60,
  articleTitleMax: 160,
  articleExcerptMax: 360,
  contactMessageMax: 2000,
};

export function formatCOP(value: number | null | undefined): string {
  if (typeof value !== 'number' || Number.isNaN(value) || value < 0) {
    return 'Consultar precio en tienda';
  }
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDateCO(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return '';
  }
}

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSafeImageSrc(src: string): boolean {
  if (!src) return false;
  return (
    src.startsWith('https://') ||
    src.startsWith('/src/assets/') ||
    src.startsWith('/uploads/') ||
    /^svg:[a-z0-9-]+$/.test(src)
  );
}

export function buildWhatsAppShareUrl(productName: string, productUrl: string): string {
  const message = `Mira esta recomendación de CASA EN ORDEN: ${productName} — ${productUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function generateSafeId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `${prefix}-${randomPart}`;
}
