import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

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
}

function readFirebaseConfig(): FirebaseClientConfig {
  try {
    const raw = fs.readFileSync(path.resolve(__dirname, 'firebase-applet-config.json'), 'utf8');
    return JSON.parse(raw) as FirebaseClientConfig;
  } catch {
    return {};
  }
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

function resolveBaseUrl(req: express.Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && configured.startsWith('http')) {
    return configured.replace(/\/$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`;
  return `${proto}://${host}`.replace(/\/$/, '');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '3mb' }));

  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'casa-en-orden' });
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

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = resolveBaseUrl(req);
    const urls = [
      ...STATIC_ROUTES.map((route) => ({ loc: `${baseUrl}${route}`, priority: route === '/' ? '1.0' : '0.8' })),
      ...DEMO_PRODUCT_SLUGS.map((slug) => ({ loc: `${baseUrl}/producto/${slug}`, priority: '0.7' })),
      ...ARTICLE_SLUGS.map((slug) => ({ loc: `${baseUrl}/blog/${slug}`, priority: '0.7' })),
    ];
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map(
        (item) =>
          `  <url><loc>${item.loc}</loc><changefreq>weekly</changefreq><priority>${item.priority}</priority></url>`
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
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CASA EN ORDEN server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
