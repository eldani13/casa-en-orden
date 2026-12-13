import type { Article, Category, Product } from '../types/catalog';

const NOW_ISO = '2026-12-01T10:00:00.000Z';

export const SEED_CATEGORIES: Category[] = [
  {
    id: 'cat-organizacion',
    name: 'Organización',
    slug: 'organizacion',
    description:
      'Soluciones modulares, canastas en fibras naturales y sistemas de almacenamiento para optimizar clósets, alacenas y repisas en apartamentos colombianos.',
    seoTitle: 'Organización del hogar | CASA EN ORDEN',
    seoDescription:
      'Ideas y organizadores prácticos para clósets, alacenas y espacios pequeños en Colombia. Descubre recomendaciones curadas.',
    image: '/src/assets/images/cat_organizacion_1797183994143.jpg',
    order: 1,
    updatedAt: NOW_ISO,
  },
  {
    id: 'cat-cocina',
    name: 'Cocina',
    slug: 'cocina',
    description:
      'Frascos herméticos, organizadores de cajones en bambú y utensilios funcionales que mantienen tu mesón despejado y listo para cocinar.',
    seoTitle: 'Organizadores y accesorios de cocina | CASA EN ORDEN',
    seoDescription:
      'Recomendaciones de organizadores para cocina, alacena y mesón en Colombia. Prácticos, duraderos y fáciles de limpiar.',
    image: '/src/assets/images/cat_cocina_1797183995352.jpg',
    order: 2,
    updatedAt: NOW_ISO,
  },
  {
    id: 'cat-decoracion',
    name: 'Decoración',
    slug: 'decoracion',
    description:
      'Piezas cálidas de cerámica mate, textiles en lino y acentos minimalistas pensados para dar calma y carácter a salas y comedores.',
    seoTitle: 'Decoración minimalista y cálida | CASA EN ORDEN',
    seoDescription:
      'Inspírate con piezas de decoración económica y minimalista para salas, comedores y estudios en tu hogar.',
    image: '/src/assets/images/cat_decoracion_1797183995845.jpg',
    order: 3,
    updatedAt: NOW_ISO,
  },
  {
    id: 'cat-dormitorio',
    name: 'Dormitorio',
    slug: 'dormitorio',
    description:
      'Ropa de cama fresca, organizadores bajo cama y mesas auxiliares compactas para crear un refugio sereno de descanso.',
    seoTitle: 'Ideas y productos para dormitorio | CASA EN ORDEN',
    seoDescription:
      'Organiza y renueva tu habitación con textiles neutros, iluminación cálida y almacenamiento inteligente.',
    image: '/src/assets/images/cat_dormitorio_1797183995577.jpg',
    order: 4,
    updatedAt: NOW_ISO,
  },
  {
    id: 'cat-bano',
    name: 'Baño',
    slug: 'bano',
    description:
      'Bandejas en bambú, dispensadores recargables y toallas de secado rápido para transformar baños pequeños en espacios tipo spa.',
    seoTitle: 'Accesorios para baños modernos | CASA EN ORDEN',
    seoDescription:
      'Descubre bandejas, dispensadores y organizadores para mantener tu baño siempre ordenado y acogedor.',
    image: '/src/assets/images/cat_bano_1797183995805.jpg',
    order: 5,
    updatedAt: NOW_ISO,
  },
  {
    id: 'cat-limpieza',
    name: 'Limpieza',
    slug: 'limpieza',
    description:
      'Herramientas discretas, cepillos de madera y estaciones compactas de lavado que facilitan la rutina diaria sin saturar la zona de ropas.',
    seoTitle: 'Productos útiles de limpieza y lavandería | CASA EN ORDEN',
    seoDescription:
      'Encuentra accesorios prácticos y organizadores para tu zona de ropas y limpieza diaria en casa.',
    image: 'svg:limpieza',
    order: 6,
    updatedAt: NOW_ISO,
  },
  {
    id: 'cat-iluminacion',
    name: 'Iluminación',
    slug: 'iluminacion',
    description:
      'Lámparas de luz cálida, tiras recargables para gabinetes y luminarias de mesa que aportan atmósfera acogedora en cada estancia.',
    seoTitle: 'Iluminación cálida para el hogar | CASA EN ORDEN',
    seoDescription:
      'Recomendaciones de lámparas de mesa, apliques y luz cálida para salas, cocinas y dormitorios.',
    image: 'svg:iluminacion',
    order: 7,
    updatedAt: NOW_ISO,
  },
];

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'demo-frascos-alacena-bambu',
    name: 'Set de frascos herméticos con tapa de bambú (Demo)',
    slug: 'set-frascos-hermeticos-tapa-bambu-demo',
    shortDescription:
      'Producto demostrativo para ilustrar la presentación de frascos apilables de vidrio en la alacena.',
    description:
      'Ficha de demostración diseñada para mostrar cómo se presentan organizadores herméticos de alacena en CASA EN ORDEN. Al conectar un enlace de afiliado verificado desde el panel administrativo, el visitante podrá consultar disponibilidad y precio actualizado directamente en la tienda aliada.',
    categorySlug: 'cocina',
    categoryName: 'Cocina',
    image: '/src/assets/images/cat_organizacion_1797183994143.jpg',
    gallery: [
      '/src/assets/images/cat_organizacion_1797183994143.jpg',
      '/src/assets/images/cat_cocina_1797183995352.jpg',
    ],
    price: null,
    previousPrice: null,
    currency: 'COP',
    store: 'Mercado Libre Colombia',
    affiliateUrl: '',
    status: 'demo',
    isDemo: true,
    isFeatured: true,
    isOffer: false,
    offerValidUntil: null,
    recommendationTag: 'Producto de prueba',
    benefits: [
      'Ejemplo de presentación clara para visibilidad instantánea de granos y pastas.',
      'Demuestra la estructura de beneficios orientados a espacios compactos.',
    ],
    features: [
      'Contenido demostrativo editable desde el panel administrativo.',
      'Moneda configurada para Colombia (COP) al ingresar precio verificado.',
      'Compatible con enlace externo verificado de Mercado Libre Afiliados.',
    ],
    publishedAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'demo-organizador-cubiertos-bambu',
    name: 'Organizador extensible de cajón en bambú (Demo)',
    slug: 'organizador-extensible-cajon-bambu-demo',
    shortDescription:
      'Elemento de prueba para bandejas ajustables de cubiertos y utensilios de cocina.',
    description:
      'Artículo demostrativo preparado para catalogar separadores de cajón ajustables. Permite verificar la experiencia de lectura, galería y redirección segura antes de incorporar enlaces comerciales reales.',
    categorySlug: 'cocina',
    categoryName: 'Cocina',
    image: '/src/assets/images/cat_cocina_1797183995352.jpg',
    gallery: [
      '/src/assets/images/cat_cocina_1797183995352.jpg',
      '/src/assets/images/hero_modern_kitchen_1797183994376.jpg',
    ],
    price: null,
    previousPrice: null,
    currency: 'COP',
    store: 'Mercado Libre Colombia',
    affiliateUrl: '',
    status: 'demo',
    isDemo: true,
    isFeatured: true,
    isOffer: false,
    offerValidUntil: null,
    recommendationTag: 'Producto de prueba',
    benefits: [
      'Muestra cómo resaltar la adaptabilidad a distintos anchos de cajón.',
      'Pensado para cocinas de apartamentos modernos.',
    ],
    features: [
      'Registro demostrativo sin precio inventado ni enlace comercial falso.',
      'Listo para actualizar con URL de afiliado real en el CMS.',
    ],
    publishedAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'demo-canastas-fibra-natural',
    name: 'Par de canastas tejidas en fibra natural (Demo)',
    slug: 'par-canastas-tejidas-fibra-natural-demo',
    shortDescription:
      'Producto demostrativo de cestos organizadores para repisas abiertas, sala o clóset.',
    description:
      'Ejemplo editorial de canastas tejidas para ocultar cables, mantas o insumos diarios manteniendo una estética cálida y uniforme en estanterías abiertas.',
    categorySlug: 'organizacion',
    categoryName: 'Organización',
    image: '/src/assets/images/cat_organizacion_1797183994143.jpg',
    gallery: ['/src/assets/images/cat_organizacion_1797183994143.jpg'],
    price: null,
    previousPrice: null,
    currency: 'COP',
    store: 'Tienda Aliada',
    affiliateUrl: '',
    status: 'demo',
    isDemo: true,
    isFeatured: true,
    isOffer: false,
    offerValidUntil: null,
    recommendationTag: 'Producto de prueba',
    benefits: [
      'Reduce el ruido visual en repisas y bibliotecas abiertas.',
      'Aporta textura natural acorde a una paleta marfil y arena.',
    ],
    features: [
      'Ficha demostrativa editable sin tocar código.',
      'Etiquetado transparente como contenido de prueba.',
    ],
    publishedAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'demo-cajas-modulares-closet',
    name: 'Sistema modular apilable para clóset (Demo)',
    slug: 'sistema-modular-apilable-closet-demo',
    shortDescription:
      'Ejemplo ilustrativo de cajas con visor frontal para prendas dobladas y ropa de temporada.',
    description:
      'Producto de prueba diseñado para demostrar la organización vertical en armarios profundos o compartidos. Puede conectarse a cualquier programa de afiliados compatible.',
    categorySlug: 'organizacion',
    categoryName: 'Organización',
    image: 'svg:organizador-modular',
    gallery: ['svg:organizador-modular'],
    price: null,
    previousPrice: null,
    currency: 'COP',
    store: 'Mercado Libre Colombia',
    affiliateUrl: '',
    status: 'demo',
    isDemo: true,
    isFeatured: false,
    isOffer: false,
    offerValidUntil: null,
    recommendationTag: 'Producto de prueba',
    benefits: [
      'Aprovecha la altura de entrepaños desaprovechados.',
      'Facilita mantener doblado uniforme por categorías.',
    ],
    features: [
      'Ejemplo de ficha en catálogo con ilustración vectorial limpia.',
      'Precio mostrado solo cuando se ingresa dato verificado.',
    ],
    publishedAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'demo-jarron-ceramica-mate',
    name: 'Jarrón artesanal de cerámica mate marfil (Demo)',
    slug: 'jarron-artesanal-ceramica-mate-marfil-demo',
    shortDescription:
      'Pieza demostrativa para centros de mesa, consolas de entrada o mesas auxiliares.',
    description:
      'Ficha de prueba pensada para recomendaciones de decoración sobria y atemporal. Ideal para acompañar ramas secas, eucalipto o follaje verde en salas luminosas.',
    categorySlug: 'decoracion',
    categoryName: 'Decoración',
    image: '/src/assets/images/cat_decoracion_1797183995845.jpg',
    gallery: ['/src/assets/images/cat_decoracion_1797183995845.jpg'],
    price: null,
    previousPrice: null,
    currency: 'COP',
    store: 'Tienda Aliada',
    affiliateUrl: '',
    status: 'demo',
    isDemo: true,
    isFeatured: true,
    isOffer: false,
    offerValidUntil: null,
    recommendationTag: 'Producto de prueba',
    benefits: [
      'Aporta presencia escultórica sin recargar la superficie.',
      'Combina fácilmente con madera clara, travertino y lino.',
    ],
    features: [
      'Contenido demostrativo de prueba.',
      'Compatible con seguimiento real de clics en tienda.',
    ],
    publishedAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'demo-cojin-lino-lavado',
    name: 'Funda de cojín en lino lavado tono arena (Demo)',
    slug: 'funda-cojin-lino-lavado-tono-arena-demo',
    shortDescription:
      'Ejemplo demostrativo de textil neutro para renovar el sofá sin cambiar el mobiliario.',
    description:
      'Producto de prueba que ejemplifica recomendaciones accesibles para actualizar la textura y calidez de la sala mediante textiles naturales.',
    categorySlug: 'decoracion',
    categoryName: 'Decoración',
    image: 'svg:textil-lino',
    gallery: ['svg:textil-lino'],
    price: null,
    previousPrice: null,
    currency: 'COP',
    store: 'Mercado Libre Colombia',
    affiliateUrl: '',
    status: 'demo',
    isDemo: true,
    isFeatured: false,
    isOffer: false,
    offerValidUntil: null,
    recommendationTag: 'Producto de prueba',
    benefits: [
      'Renueva visualmente sofás y poltronas con inversión moderada.',
      'Funda desmontable práctica para lavado doméstico.',
    ],
    features: [
      'Producto demostrativo identificable en catálogo.',
      'Preparado para enlace afiliado y vigencia de oferta si aplica.',
    ],
    publishedAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'demo-juego-sabanas-algodon',
    name: 'Juego de sábanas suaves en algodón neutro (Demo)',
    slug: 'juego-sabanas-suaves-algodon-neutro-demo',
    shortDescription:
      'Muestra de ficha para ropa de cama transpirable adecuada para climas templados y cálidos.',
    description:
      'Ficha demostrativa para artículos de descanso en dormitorio. Presenta información clara sobre sensación térmica y cuidado sin prometer especificaciones no verificadas.',
    categorySlug: 'dormitorio',
    categoryName: 'Dormitorio',
    image: '/src/assets/images/cat_dormitorio_1797183995577.jpg',
    gallery: ['/src/assets/images/cat_dormitorio_1797183995577.jpg'],
    price: null,
    previousPrice: null,
    currency: 'COP',
    store: 'Mercado Libre Colombia',
    affiliateUrl: '',
    status: 'demo',
    isDemo: true,
    isFeatured: true,
    isOffer: false,
    offerValidUntil: null,
    recommendationTag: 'Producto de prueba',
    benefits: [
      'Estética serena y luminosa para habitaciones principales o auxiliares.',
      'Textura pensada para confort nocturno diario.',
    ],
    features: [
      'Ejemplo demostrativo para el módulo de Dormitorio.',
      'Editable desde el CMS administrativo.',
    ],
    publishedAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'demo-guia-organizacion-hogar',
    name: 'Guía práctica digital: Tu casa en orden en 14 días (Demo)',
    slug: 'guia-practica-casa-en-orden-14-dias-demo',
    shortDescription:
      'Ejemplo demostrativo de producto digital compatible con programas como Hotmart.',
    description:
      'Producto demostrativo que ilustra cómo CASA EN ORDEN también puede recomendar infoproductos o guías prácticas de organización mediante Hotmart u otras plataformas aliadas.',
    categorySlug: 'dormitorio',
    categoryName: 'Dormitorio',
    image: 'svg:guia-editorial',
    gallery: ['svg:guia-editorial'],
    price: null,
    previousPrice: null,
    currency: 'COP',
    store: 'Hotmart',
    affiliateUrl: '',
    status: 'demo',
    isDemo: true,
    isFeatured: false,
    isOffer: false,
    offerValidUntil: null,
    recommendationTag: 'Producto de prueba',
    benefits: [
      'Plan paso a paso por zonas para depurar y ordenar sin abrumarse.',
      'Formato compatible con recomendaciones digitales en Hotmart.',
    ],
    features: [
      'Registro demostrativo para validar flujos de infoproductos.',
      'Sin enlace externo falso hasta configurar URL de afiliado real.',
    ],
    publishedAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'demo-set-dispensadores-ambar',
    name: 'Set de dispensadores ámbar con bandeja de bambú (Demo)',
    slug: 'set-dispensadores-ambar-bandeja-bambu-demo',
    shortDescription:
      'Producto demostrativo para unificar jabón líquido y crema de manos en el lavamanos.',
    description:
      'Ficha de demostración orientada a baños modernos y funcionales. Permite reemplazar envases plásticos comerciales por una presentación limpia y recargable.',
    categorySlug: 'bano',
    categoryName: 'Baño',
    image: '/src/assets/images/cat_bano_1797183995805.jpg',
    gallery: ['/src/assets/images/cat_bano_1797183995805.jpg'],
    price: null,
    previousPrice: null,
    currency: 'COP',
    store: 'Mercado Libre Colombia',
    affiliateUrl: '',
    status: 'demo',
    isDemo: true,
    isFeatured: true,
    isOffer: false,
    offerValidUntil: null,
    recommendationTag: 'Producto de prueba',
    benefits: [
      'Unifica visualmente el mesón del baño en segundos.',
      'Promueve la recarga y reducción de empaques visuales.',
    ],
    features: [
      'Contenido demostrativo para pruebas visuales y de navegación.',
      'Consultar precio en tienda al asociar enlace verificado.',
    ],
    publishedAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'demo-toallas-waffle-algodon',
    name: 'Juego de toallas tipo waffle en tono oliva y arena (Demo)',
    slug: 'juego-toallas-waffle-oliva-arena-demo',
    shortDescription:
      'Artículo de prueba para textiles de baño ligeros y de secado ágil.',
    description:
      'Ejemplo demostrativo para ilustrar textiles de baño pensados para espacios con poca ventilación o apartamentos urbanos.',
    categorySlug: 'bano',
    categoryName: 'Baño',
    image: '/src/assets/images/cat_bano_1797183995805.jpg',
    gallery: ['/src/assets/images/cat_bano_1797183995805.jpg'],
    price: null,
    previousPrice: null,
    currency: 'COP',
    store: 'Tienda Aliada',
    affiliateUrl: '',
    status: 'demo',
    isDemo: true,
    isFeatured: false,
    isOffer: false,
    offerValidUntil: null,
    recommendationTag: 'Producto de prueba',
    benefits: [
      'Ocupan menos volumen al doblar o colgar en ganchos compactos.',
      'Aportan acento verde oliva y arena en el baño.',
    ],
    features: [
      'Ficha demostrativa editable en el panel.',
      'Sin valoraciones ni descuentos ficticios.',
    ],
    publishedAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'demo-organizador-zona-ropas',
    name: 'Estación compacta para cepillos y detergentes (Demo)',
    slug: 'estacion-compacta-cepillos-detergentes-demo',
    shortDescription:
      'Producto demostrativo para mantener la zona de ropas ordenada y libre de frascos sueltos.',
    description:
      'Artículo de prueba enfocado en cuartos de ropas pequeños, muy frecuentes en vivienda urbana en Colombia. Agrupa atomizadores, cepillos y paños en un solo módulo.',
    categorySlug: 'limpieza',
    categoryName: 'Limpieza',
    image: 'svg:limpieza',
    gallery: ['svg:limpieza'],
    price: null,
    previousPrice: null,
    currency: 'COP',
    store: 'Mercado Libre Colombia',
    affiliateUrl: '',
    status: 'demo',
    isDemo: true,
    isFeatured: true,
    isOffer: false,
    offerValidUntil: null,
    recommendationTag: 'Producto de prueba',
    benefits: [
      'Facilita trasladar los implementos de limpieza entre espacios.',
      'Libera espacio debajo del lavadero o gabinete.',
    ],
    features: [
      'Registro demostrativo de categoría Limpieza.',
      'Listo para vincular enlace comercial verificado.',
    ],
    publishedAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'demo-lampara-mesa-plisada',
    name: 'Lámpara de mesa con pantalla plisada luz cálida (Demo)',
    slug: 'lampara-mesa-pantalla-plisada-luz-calida-demo',
    shortDescription:
      'Producto demostrativo de iluminación ambiental suave para mesitas de noche o consola.',
    description:
      'Ejemplo editorial de lámpara compacta pensada para reemplazar la luz fría de techo durante la noche, creando una atmósfera cálida y descansada.',
    categorySlug: 'iluminacion',
    categoryName: 'Iluminación',
    image: 'svg:iluminacion',
    gallery: ['svg:iluminacion', '/src/assets/images/cat_dormitorio_1797183995577.jpg'],
    price: null,
    previousPrice: null,
    currency: 'COP',
    store: 'Tienda Aliada',
    affiliateUrl: '',
    status: 'demo',
    isDemo: true,
    isFeatured: true,
    isOffer: false,
    offerValidUntil: null,
    recommendationTag: 'Producto de prueba',
    benefits: [
      'Difumina la luz de manera uniforme sin deslumbrar.',
      'Aporta calidez inmediata en dormitorios y rincones de lectura.',
    ],
    features: [
      'Contenido demostrativo claramente marcado.',
      'Precio y enlace disponibles al configurar producto real.',
    ],
    publishedAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
];

export const SEED_ARTICLES: Article[] = [
  {
    id: 'art-10-ideas-cocina-pequena',
    title: '10 ideas para organizar una cocina pequeña sin hacer remodelaciones',
    slug: '10-ideas-para-organizar-una-cocina-pequena',
    excerpt:
      'Estrategias prácticas con frascos apilables, bandejas por zonas y aprovechamiento vertical para ganar superficie libre en cocinas compactas.',
    seoTitle: '10 ideas para organizar una cocina pequeña | Blog CASA EN ORDEN',
    seoDescription:
      'Descubre organizadores para cocina y trucos sencillos para despejar tu mesón y aprovechar cada entrepaño en apartamentos pequeños.',
    categoryTag: 'Cocina y alacena',
    image: '/src/assets/images/cat_cocina_1797183995352.jpg',
    altText: 'Mesón de cocina minimalista en piedra travertino con organizador de bambú y cuenco de cerámica oliva',
    relatedProductIds: ['demo-frascos-alacena-bambu', 'demo-organizador-cubiertos-bambu'],
    status: 'published',
    readingTimeMinutes: 5,
    publishedAt: '2026-11-20T09:00:00.000Z',
    updatedAt: NOW_ISO,
    sections: [
      {
        heading: '1. Despeja el mesón dejando solo lo de uso diario',
        paragraphs: [
          'En cocinas pequeñas, cada centímetro de mesón libre multiplica la sensación de amplitud. Deja a la vista únicamente los elementos que usas todos los días —como la cafetera o la tabla de corte— y agrupa aceites y condimentos sobre una bandeja compacta.',
        ],
      },
      {
        heading: '2. Estandariza los envases de la alacena',
        paragraphs: [
          'Reemplazar bolsas abiertas de distinto tamaño por frascos herméticos apilables evita desperdicios y permite ver de un vistazo qué ingredientes necesitas reponer antes de ir al supermercado.',
        ],
      },
      {
        heading: '3. Divide los cajones por función',
        paragraphs: [
          'Un organizador extensible en bambú transforma un cajón desordenado en compartimentos claros para cubiertos, cucharas medidoras y utensilios de preparación, evitando que las piezas se enganchen al abrir.',
        ],
      },
    ],
  },
  {
    id: 'art-aprovechar-espacios-apartamento',
    title: 'Cómo aprovechar mejor los espacios de tu apartamento',
    slug: 'como-aprovechar-mejor-los-espacios-de-tu-apartamento',
    excerpt:
      'Criterios simples para ganar almacenamiento en altura, elegir muebles ligeros y mantener la circulación fluida en viviendas urbanas.',
    seoTitle: 'Cómo aprovechar mejor los espacios de tu apartamento | CASA EN ORDEN',
    seoDescription:
      'Ideas y productos para apartamentos pequeños: organización vertical, cestos discretos y distribución funcional.',
    categoryTag: 'Apartamentos pequeños',
    image: '/src/assets/images/cat_organizacion_1797183994143.jpg',
    altText: 'Estantería de roble organizada con canastas tejidas y frascos etiquetados en espacio luminoso',
    relatedProductIds: ['demo-canastas-fibra-natural', 'demo-cajas-modulares-closet'],
    status: 'published',
    readingTimeMinutes: 4,
    publishedAt: '2026-11-24T09:00:00.000Z',
    updatedAt: NOW_ISO,
    sections: [
      {
        heading: 'Piensa en vertical antes de comprar más muebles',
        paragraphs: [
          'La mayoría de las habitaciones pierden hasta un tercio de su capacidad por dejar espacio vacío sobre los entrepaños superiores del clóset o alrededor de la lavadora. Los módulos apilables permiten sumar almacenamiento sin ocupar más piso.',
        ],
      },
      {
        heading: 'Unifica lo que queda a la vista con cestos cerrados',
        paragraphs: [
          'Cuando una biblioteca o repisa abierta guarda cargadores, documentos o textiles, agruparlos dentro de canastas de fibra natural transforma el desorden visual en una superficie calma.',
        ],
      },
    ],
  },
  {
    id: 'art-accesorios-practicos-hogar',
    title: 'Accesorios prácticos que facilitan la vida en casa',
    slug: 'accesorios-practicos-que-facilitan-la-vida-en-casa',
    excerpt:
      'Pequeñas mejoras cotidianas —desde iluminación puntual hasta estaciones de limpieza— que reducen el tiempo dedicado a ordenar.',
    seoTitle: 'Accesorios útiles para el hogar | Blog CASA EN ORDEN',
    seoDescription:
      'Selección editorial de accesorios útiles para el hogar que simplifican la rutina diaria de orden y limpieza.',
    categoryTag: 'Vida práctica',
    image: '/src/assets/images/hero_modern_kitchen_1797183994376.jpg',
    altText: 'Cocina y comedor moderno cálido con isla de travertino y madera clara',
    relatedProductIds: ['demo-organizador-zona-ropas', 'demo-lampara-mesa-plisada'],
    status: 'published',
    readingTimeMinutes: 4,
    publishedAt: '2026-11-28T09:00:00.000Z',
    updatedAt: NOW_ISO,
    sections: [
      {
        heading: 'Un lugar fijo para cada rutina',
        paragraphs: [
          'El desorden rara vez surge por falta de voluntad; suele aparecer cuando un objeto de uso frecuente no tiene un sitio cómodo para volver. Crear estaciones específicas para limpieza o llaves ahorra minutos cada mañana.',
        ],
      },
      {
        heading: 'Iluminación cálida para cerrar el día',
        paragraphs: [
          'Contar con una lámpara de mesa de luz suave en sala o dormitorio ayuda a delimitar momentos de descanso y hace más acogedor cualquier rincón sin necesidad de intervenir las instalaciones eléctricas.',
        ],
      },
    ],
  },
  {
    id: 'art-ideas-economicas-decorar-sala',
    title: 'Ideas económicas para decorar una sala con calidez y equilibrio',
    slug: 'ideas-economicas-decorar-una-sala',
    excerpt:
      'Cómo renovar el ambiente de tu sala usando textiles neutros, una paleta coherente y piezas puntuales de cerámica o follaje.',
    seoTitle: 'Decoración económica para sala | Blog CASA EN ORDEN',
    seoDescription:
      'Aprende cómo decorar una sala con presupuesto moderado usando cojines de lino, jarrones y luz cálida.',
    categoryTag: 'Decoración',
    image: '/src/assets/images/cat_decoracion_1797183995845.jpg',
    altText: 'Sala minimalista en tonos marfil y arena con jarrón de cerámica y ramas de eucalipto',
    relatedProductIds: ['demo-jarron-ceramica-mate', 'demo-cojin-lino-lavado'],
    status: 'published',
    readingTimeMinutes: 4,
    publishedAt: '2026-12-01T09:00:00.000Z',
    updatedAt: NOW_ISO,
    sections: [
      {
        heading: 'Trabaja con una paleta de tres tonos base',
        paragraphs: [
          'Combinar marfil, arena y un acento verde oliva o madera natural permite que piezas económicas luzcan integradas y elegantes, como parte de un conjunto pensado.',
        ],
      },
      {
        heading: 'Texturas antes que cantidad de adornos',
        paragraphs: [
          'En lugar de llenar las mesas con muchos objetos pequeños, elige un jarrón de buena proporción y dos fundas de cojín en tejido natural. El espacio respirará y será mucho más fácil de limpiar.',
        ],
      },
    ],
  },
  {
    id: 'art-como-mantener-ordenado-tu-bano',
    title: 'Cómo mantener ordenado tu baño todos los días sin esfuerzo',
    slug: 'como-mantener-ordenado-tu-bano',
    excerpt:
      'Hábitos y accesorios sencillos para evitar botellas acumuladas en la ducha y mantener el lavamanos despejado.',
    seoTitle: 'Accesorios para baños modernos y ordenados | CASA EN ORDEN',
    seoDescription:
      'Guía práctica sobre cómo mantener ordenado tu baño con bandejas, dispensadores recargables y textiles ligeros.',
    categoryTag: 'Baño',
    image: '/src/assets/images/cat_bano_1797183995805.jpg',
    altText: 'Lavamanos en piedra con dispensadores ámbar sobre bandeja de bambú y toallas dobladas',
    relatedProductIds: ['demo-set-dispensadores-ambar', 'demo-toallas-waffle-algodon'],
    status: 'published',
    readingTimeMinutes: 3,
    publishedAt: '2026-12-03T09:00:00.000Z',
    updatedAt: NOW_ISO,
    sections: [
      {
        heading: 'Agrupa sobre bandejas impermeables',
        paragraphs: [
          'Cuando el jabón, la crema y el vaso se apoyan directamente sobre el mesón, limpiar alrededor toma el doble de tiempo. Una bandeja en bambú o piedra reúne todo en un único gesto.',
        ],
      },
      {
        heading: 'Elige toallas ligeras de secado rápido',
        paragraphs: [
          'Las toallas tipo waffle ocupan menos espacio al doblarlas y se secan más rápido en baños con ventilación limitada, evitando olores por humedad.',
        ],
      },
    ],
  },
];
