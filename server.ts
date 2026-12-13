import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');
const ADMIN_EMAIL = 'luis.cantilloooo13@gmail.com';

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

interface FirebaseClientConfig {
  apiKey?: string;
  projectId?: string;
  firestoreDatabaseId?: string;
}

function readFirebaseConfig(): FirebaseClientConfig {
  try {
    const raw = fs.readFileSync(path.resolve(__dirname, 'firebase-applet-config.json'), 'utf8');
    return JSON.parse(raw) as FirebaseClientConfig;
  } catch {
    return {};
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getValidatedGaId(): string | null {
  const raw = (process.env.GA_MEASUREMENT_ID || '').trim();
  return /^G-[A-Z0-9]{4,20}$/.test(raw) ? raw : null;
}

function getValidatedVerificationToken(): string | null {
  const raw = (process.env.GOOGLE_SITE_VERIFICATION || '').trim();
  return /^[a-zA-Z0-9_-]{10,120}$/.test(raw) ? raw : null;
}

async function verifyAdminBearerToken(authHeader: string | undefined): Promise<{ email: string } | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || idToken.length > 4096) {
    return null;
  }
  const { apiKey } = readFirebaseConfig();
  if (!apiKey) {
    return null;
  }

  try {
    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!response.ok) {
      return null;
    }
    const payload = (await response.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean }>;
    };
    const user = payload.users?.[0];
    if (!user || !user.email || !user.emailVerified) {
      return null;
    }
    if (user.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      return null;
    }
    return { email: user.email };
  } catch {
    return null;
  }
}

const STATIC_ROUTES = [
  '/',
  '/organizacion',
  '/cocina',
  '/decoracion',
  '/dormitorio',
  '/bano',
  '/limpieza',
  '/iluminacion',
  '/ofertas',
  '/blog',
  '/nosotros',
  '/contacto',
  '/privacidad',
  '/cookies',
  '/terminos',
  '/aviso-afiliados',
];

const DEMO_PRODUCT_SLUGS = [
  'set-frascos-hermeticos-tapa-bambu-demo',
  'organizador-extensible-cajon-bambu-demo',
  'par-canastas-tejidas-fibra-natural-demo',
  'sistema-modular-apilable-closet-demo',
  'jarron-artesanal-ceramica-mate-marfil-demo',
  'funda-cojin-lino-lavado-tono-arena-demo',
  'juego-sabanas-suaves-algodon-neutro-demo',
  'guia-practica-casa-en-orden-14-dias-demo',
  'set-dispensadores-ambar-bandeja-bambu-demo',
  'juego-toallas-waffle-oliva-arena-demo',
  'estacion-compacta-cepillos-detergentes-demo',
  'lampara-mesa-pantalla-plisada-luz-calida-demo',
];

const ARTICLE_SLUGS = [
  '10-ideas-para-organizar-una-cocina-pequena',
  'como-aprovechar-mejor-los-espacios-de-tu-apartamento',
  'accesorios-practicos-que-facilitan-la-vida-en-casa',
  'ideas-economicas-para-decorar-una-sala',
  'como-mantener-ordenado-tu-bano',
];

const ROUTE_SEO_META: Record<string, { title: string; description: string; noindex?: boolean }> = {
  '/': {
    title: 'CASA EN ORDEN — Ideas que transforman tu hogar',
    description:
      'Descubre productos prácticos, bonitos y funcionales para organizar, decorar y transformar cada rincón de tu hogar en Colombia.',
  },
  '/organizacion': {
    title: 'Organización del hogar | CASA EN ORDEN',
    description:
      'Ideas y organizadores prácticos para clósets, alacenas y espacios pequeños en Colombia.',
  },
  '/cocina': {
    title: 'Organizadores y accesorios de cocina | CASA EN ORDEN',
    description:
      'Recomendaciones de organizadores para cocina, alacena y mesón en Colombia.',
  },
  '/decoracion': {
    title: 'Decoración minimalista y cálida | CASA EN ORDEN',
    description:
      'Inspírate con piezas de decoración económica y minimalista para salas y comedores.',
  },
  '/dormitorio': {
    title: 'Ideas y productos para dormitorio | CASA EN ORDEN',
    description:
      'Organiza y renueva tu habitación con textiles neutros, iluminación cálida y almacenamiento inteligente.',
  },
  '/bano': {
    title: 'Accesorios para baños modernos | CASA EN ORDEN',
    description:
      'Descubre bandejas, dispensadores y organizadores para mantener tu baño siempre ordenado.',
  },
  '/limpieza': {
    title: 'Productos útiles de limpieza y lavandería | CASA EN ORDEN',
    description:
      'Encuentra accesorios prácticos y organizadores para tu zona de ropas y limpieza diaria.',
  },
  '/iluminacion': {
    title: 'Iluminación cálida para el hogar | CASA EN ORDEN',
    description:
      'Recomendaciones de lámparas de mesa, apliques y luz cálida para salas y dormitorios.',
  },
  '/ofertas': {
    title: 'Ofertas verificadas para el hogar | CASA EN ORDEN',
    description:
      'Promociones verificadas y vigentes en organización, cocina y decoración en Colombia.',
  },
  '/blog': {
    title: 'Blog e ideas para el hogar | CASA EN ORDEN',
    description:
      'Guías prácticas sobre organizadores para cocina, apartamentos pequeños y decoración económica.',
  },
  '/nosotros': {
    title: 'Nosotros | CASA EN ORDEN',
    description:
      'Conoce el propósito editorial de CASA EN ORDEN para ayudar a transformar hogares en Colombia.',
  },
  '/contacto': {
    title: 'Contacto | CASA EN ORDEN',
    description: 'Escríbenos para consultas editoriales o propuestas en Colombia.',
  },
  '/privacidad': {
    title: 'Política de privacidad | CASA EN ORDEN',
    description: 'Política de protección de datos personales en CASA EN ORDEN.',
  },
  '/cookies': {
    title: 'Política de cookies | CASA EN ORDEN',
    description: 'Información sobre el uso de cookies esenciales en CASA EN ORDEN.',
  },
  '/terminos': {
    title: 'Términos y condiciones | CASA EN ORDEN',
    description: 'Condiciones de uso de la plataforma de recomendaciones CASA EN ORDEN.',
  },
  '/aviso-afiliados': {
    title: 'Aviso de afiliados | CASA EN ORDEN',
    description: 'Declaración transparente sobre marketing de afiliados en CASA EN ORDEN.',
  },
  '/admin': {
    title: 'Panel Administrativo | CASA EN ORDEN',
    description: 'Administración interna de CASA EN ORDEN.',
    noindex: true,
  },
};

function resolveBaseUrl(req: express.Request): string {
  const siteUrl = process.env.SITE_URL?.trim();
  if (siteUrl && siteUrl.startsWith('http')) {
    return siteUrl.replace(/\/$/, '');
  }
  const forwardedHost = typeof req.headers['x-forwarded-host'] === 'string' ? req.headers['x-forwarded-host'] : '';
  const rawHost = forwardedHost || req.headers.host || '';
  if (rawHost && !rawHost.startsWith('localhost') && !rawHost.startsWith('127.0.0.1')) {
    const proto =
      (typeof req.headers['x-forwarded-proto'] === 'string' && req.headers['x-forwarded-proto']) ||
      req.protocol ||
      'https';
    return `${proto}://${rawHost}`.replace(/\/$/, '');
  }
  const appUrl = process.env.APP_URL?.trim();
  if (appUrl && appUrl.startsWith('http')) {
    return appUrl.replace(/\/$/, '');
  }
  return `http://localhost:${PORT}`;
}

interface FirestoreRestDoc {
  fields?: {
    slug?: { stringValue?: string };
    status?: { stringValue?: string };
  };
}

async function fetchDynamicSitemapSlugs(): Promise<{ productSlugs: string[]; articleSlugs: string[] }> {
  const { projectId, firestoreDatabaseId } = readFirebaseConfig();
  if (!projectId || !firestoreDatabaseId) {
    return { productSlugs: DEMO_PRODUCT_SLUGS, articleSlugs: ARTICLE_SLUGS };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  try {
    const baseApi = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(firestoreDatabaseId)}/documents`;
    const [prodRes, artRes] = await Promise.all([
      fetch(`${baseApi}/products?pageSize=100`, { signal: controller.signal }),
      fetch(`${baseApi}/articles?pageSize=100`, { signal: controller.signal }),
    ]);

    let productSlugs = DEMO_PRODUCT_SLUGS;
    let articleSlugs = ARTICLE_SLUGS;

    if (prodRes.ok) {
      const data = (await prodRes.json()) as { documents?: FirestoreRestDoc[] };
      const parsed = (data.documents || [])
        .filter((d) => d.fields?.status?.stringValue !== 'draft')
        .map((d) => d.fields?.slug?.stringValue || '')
        .filter((s) => /^[a-z0-9-]+$/.test(s));
      if (parsed.length > 0) productSlugs = parsed;
    }

    if (artRes.ok) {
      const data = (await artRes.json()) as { documents?: FirestoreRestDoc[] };
      const parsed = (data.documents || [])
        .filter((d) => d.fields?.status?.stringValue === 'published')
        .map((d) => d.fields?.slug?.stringValue || '')
        .filter((s) => /^[a-z0-9-]+$/.test(s));
      if (parsed.length > 0) articleSlugs = parsed;
    }

    return { productSlugs, articleSlugs };
  } catch {
    return { productSlugs: DEMO_PRODUCT_SLUGS, articleSlugs: ARTICLE_SLUGS };
  } finally {
    clearTimeout(timeout);
  }
}

function injectHtmlSeo(html: string, reqPath: string, baseUrl: string): string {
  const cleanPath = reqPath.split('?')[0].replace(/\/+$/, '') || '/';
  const routeMeta = ROUTE_SEO_META[cleanPath] || {
    title: 'CASA EN ORDEN — Ideas que transforman tu hogar',
    description:
      'Descubre productos prácticos, bonitos y funcionales para organizar, decorar y transformar cada rincón de tu hogar en Colombia.',
  };

  const canonicalUrl = `${baseUrl}${cleanPath === '/' ? '/' : cleanPath}`;
  const safeTitle = escapeHtml(routeMeta.title);
  const safeDesc = escapeHtml(routeMeta.description);
  const safeUrl = escapeHtml(canonicalUrl);
  const robotsValue = routeMeta.noindex ? 'noindex, nofollow' : 'index, follow';

  const gaId = getValidatedGaId();
  const verificationToken = getValidatedVerificationToken();

  const extraTags: string[] = [];
  if (verificationToken) {
    extraTags.push(`<meta name="google-site-verification" content="${escapeHtml(verificationToken)}" />`);
  }
  if (gaId && gaId !== 'G-L5HFRCYDTE') {
    extraTags.push(
      `<script async src="https://www.googletagmanager.com/gtag/js?id=${escapeHtml(gaId)}"></script>`,
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${escapeHtml(gaId)}',{send_page_view:false});</script>`
    );
  }

  return html
    .replace(/<meta name="robots" content="[^"]*"\s*\/>/, `<meta name="robots" content="${robotsValue}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${safeUrl}" />`)
    .replace(/<title>[^<]*<\/title>/, `<title>${safeTitle}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/>/, `<meta name="description" content="${safeDesc}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${safeTitle}" />`)
    .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/, `<meta property="og:description" content="${safeDesc}" />`)
    .replace(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${safeUrl}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${safeTitle}" />`)
    .replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${safeDesc}" />`)
    .replace('<!--SEO_HEAD_EXTRA-->', extraTags.join('\n    '));
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '3mb' }));

  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'casa-en-orden' });
  });

  app.get('/google5085c179732815e3.html', (_req, res) => {
    res.type('text/html; charset=utf-8').send('google-site-verification: google5085c179732815e3.html');
  });

  app.get('/api/seo-status', (req, res) => {
    const baseUrl = resolveBaseUrl(req);
    res.json({
      baseUrl,
      gaConfigured: true,
      searchConsoleConfigured: true,
      sitemapUrl: `${baseUrl}/sitemap.xml`,
      robotsUrl: `${baseUrl}/robots.txt`,
    });
  });

  app.get('/robots.txt', (req, res) => {
    const baseUrl = resolveBaseUrl(req);
    res.type('text/plain; charset=utf-8').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', async (req, res) => {
    const baseUrl = resolveBaseUrl(req);
    const { productSlugs, articleSlugs } = await fetchDynamicSitemapSlugs();
    const urls = [
      ...STATIC_ROUTES.map((route) => ({ loc: `${baseUrl}${route}`, priority: route === '/' ? '1.0' : '0.8' })),
      ...productSlugs.map((slug) => ({ loc: `${baseUrl}/producto/${slug}`, priority: '0.7' })),
      ...articleSlugs.map((slug) => ({ loc: `${baseUrl}/blog/${slug}`, priority: '0.7' })),
    ];
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map(
        (item) =>
          `  <url><loc>${escapeHtml(item.loc)}</loc><changefreq>weekly</changefreq><priority>${item.priority}</priority></url>`
      ),
      '</urlset>',
    ].join('\n');
    res.type('application/xml; charset=utf-8').send(xml);
  });

  app.post('/api/upload', async (req, res) => {
    const adminUser = await verifyAdminBearerToken(req.headers.authorization);
    if (!adminUser) {
      res.status(401).json({ error: 'Se requiere sesión de administrador verificada para subir imágenes.' });
      return;
    }

    const { dataUrl } = req.body as { dataUrl?: unknown };
    if (typeof dataUrl !== 'string') {
      res.status(400).json({ error: 'Formato de imagen inválido.' });
      return;
    }

    const match = /^data:image\/(png|jpeg|jpg|webp|avif);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Solo se permiten imágenes PNG, JPEG, WEBP o AVIF.' });
      return;
    }

    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 2 * 1024 * 1024) {
      res.status(400).json({ error: 'La imagen debe pesar menos de 2 MB.' });
      return;
    }

    const filename = `media_${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Ruta de almacenamiento inválida.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    res.json({ url: `/uploads/${filename}` });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res) => {
      const indexPath = path.resolve(distDir, 'index.html');
      try {
        const template = fs.readFileSync(indexPath, 'utf8');
        const rendered = injectHtmlSeo(template, req.originalUrl || req.path, resolveBaseUrl(req));
        res.status(200).type('text/html; charset=utf-8').send(rendered);
      } catch {
        res.sendFile(indexPath);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CASA EN ORDEN server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
