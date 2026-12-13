import { useEffect, useState } from 'react';
import { CheckCircle2, ChevronRight } from 'lucide-react';
import { MediaFrame } from '../components/MediaFrame';
import { useCatalog } from '../context/CatalogContext';
import { submitContactMessage } from '../lib/firestoreRepo';
import { FIELD_LIMITS } from '../lib/utils';

export function NosotrosPage() {
  const { navigate, updateSEO } = useCatalog();

  useEffect(() => {
    updateSEO({
      title: 'Nosotros | CASA EN ORDEN',
      description:
        'Conoce el propósito editorial de CASA EN ORDEN: ayudarte a descubrir productos útiles y bonitos para tu hogar en Colombia.',
    });
  }, [updateSEO]);

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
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
        <span className="text-[#383A34] font-medium">Nosotros</span>
      </nav>

      <div className="bg-white border border-[#DED1BF] rounded-2xl overflow-hidden mb-10">
        <div className="aspect-[16/7] w-full bg-[#EFE7DA]">
          <MediaFrame
            src="/src/assets/images/cat_decoracion_1797183995845.jpg"
            alt="Sala luminosa y cálida estilo CASA EN ORDEN"
            priority
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-6 sm:p-10 space-y-5">
          <p className="text-xs uppercase tracking-[0.16em] text-[#9A8066]">Nuestra historia</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#383A34]">
            Ideas que transforman tu hogar.
          </h1>
          <p className="text-sm sm:text-base text-[#383A34]/85 leading-relaxed">
            CASA EN ORDEN nace en Colombia con el propósito de simplificar la búsqueda de soluciones prácticas, estéticas y duraderas para cada espacio de la casa. Sabemos que elegir entre miles de listados en internet puede resultar abrumador, especialmente cuando buscas armonía y funcionalidad para apartamentos y viviendas reales.
          </p>
          <p className="text-sm sm:text-base text-[#383A34]/85 leading-relaxed">
            No somos una tienda tradicional con inventario propio ni procesamos pagos directamente. Nuestro trabajo consiste en curar recomendaciones claras, redactar guías útiles y dirigirte de manera segura hacia comercios aliados verificados donde puedas consultar precios actualizados en pesos colombianos (COP) y realizar tu compra con confianza.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-[#DED1BF] rounded-xl p-6">
          <h2 className="font-serif text-lg font-medium text-[#383A34] mb-2">Criterio editorial</h2>
          <p className="text-sm text-[#383A34]/75 leading-relaxed">
            Priorizamos piezas que resuelven problemas reales de espacio, orden y confort sin recargar visualmente tu hogar.
          </p>
        </div>
        <div className="bg-white border border-[#DED1BF] rounded-xl p-6">
          <h2 className="font-serif text-lg font-medium text-[#383A34] mb-2">Cero datos inventados</h2>
          <p className="text-sm text-[#383A34]/75 leading-relaxed">
            Nunca publicamos precios ficticios, valoraciones falsas ni descuentos simulados. Si un precio no está verificado, te invitamos a consultarlo en tienda.
          </p>
        </div>
        <div className="bg-white border border-[#DED1BF] rounded-xl p-6">
          <h2 className="font-serif text-lg font-medium text-[#383A34] mb-2">Transparencia afiliada</h2>
          <p className="text-sm text-[#383A34]/75 leading-relaxed">
            Participamos en programas compatibles como Mercado Libre Afiliados y Hotmart, señalando con claridad cada enlace comercial.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ContactoPage() {
  const { navigate, updateSEO } = useCatalog();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    updateSEO({
      title: 'Contacto | CASA EN ORDEN',
      description: 'Escríbenos para sugerir productos, resolver dudas editoriales o proponer alianzas en Colombia.',
    });
  }, [updateSEO]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (honeypot.trim() !== '') {
      setSent(true);
      return;
    }

    if (name.trim().length < 2) {
      setError('Ingresa tu nombre completo.');
      return;
    }
    if (!FIELD_LIMITS.emailPattern.test(email.trim())) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }
    if (subject.trim().length < 3) {
      setError('Indica un asunto breve.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Tu mensaje debe tener al menos 10 caracteres.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({ name, email, subject, message });
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos enviar el mensaje.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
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
        <span className="text-[#383A34] font-medium">Contacto</span>
      </nav>

      <div className="bg-white border border-[#DED1BF] rounded-2xl p-6 sm:p-10">
        <p className="text-xs uppercase tracking-[0.16em] text-[#9A8066] mb-2">Hablemos</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#383A34] mb-3">
          Contacto
        </h1>
        <p className="text-sm sm:text-base text-[#383A34]/80 mb-8 leading-relaxed">
          ¿Tienes una consulta sobre alguna recomendación, quieres reportar un enlace roto o proponernos una colaboración editorial en Colombia? Escríbenos aquí o a <span className="font-medium text-[#383A34]">contacto@casaenorden.co</span>.
        </p>

        {sent ? (
          <div className="p-6 bg-[#F5F0E8] border border-[#687565]/40 rounded-xl flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#687565] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-serif text-lg font-medium text-[#383A34]">Mensaje recibido</h2>
              <p className="text-sm text-[#383A34]/80 mt-1">
                Gracias por escribir a CASA EN ORDEN. Revisaremos tu mensaje y te responderemos a la brevedad.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website-field">Sitio web</label>
              <input
                id="website-field"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-medium text-[#383A34] mb-1.5">
                  Nombre completo
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F5F0E8]/60 border border-[#DED1BF] rounded-lg focus:outline-none focus:border-[#687565]"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-medium text-[#383A34] mb-1.5">
                  Correo electrónico
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={160}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F5F0E8]/60 border border-[#DED1BF] rounded-lg focus:outline-none focus:border-[#687565]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-xs font-medium text-[#383A34] mb-1.5">
                Asunto
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                maxLength={140}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F5F0E8]/60 border border-[#DED1BF] rounded-lg focus:outline-none focus:border-[#687565]"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-medium text-[#383A34] mb-1.5">
                Mensaje
              </label>
              <textarea
                id="contact-message"
                rows={5}
                required
                maxLength={2000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F5F0E8]/60 border border-[#DED1BF] rounded-lg focus:outline-none focus:border-[#687565]"
              />
            </div>

            {error && <p className="text-xs text-[#8C3B2B] font-medium">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 bg-[#687565] text-white text-xs font-medium tracking-wide rounded-lg hover:bg-[#576354] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'ENVIANDO...' : 'ENVIAR MENSAJE'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export type LegalDocType = 'privacidad' | 'cookies' | 'terminos' | 'aviso-afiliados';

export function LegalPage({ type }: { type: LegalDocType }) {
  const { navigate, updateSEO } = useCatalog();

  const contentMap: Record<
    LegalDocType,
    { title: string; seoDesc: string; sections: Array<{ h: string; p: string }> }
  > = {
    privacidad: {
      title: 'Política de privacidad',
      seoDesc: 'Política de tratamiento y protección de datos personales en CASA EN ORDEN Colombia.',
      sections: [
        {
          h: '1. Responsable y finalidad del tratamiento',
          p: 'En CASA EN ORDEN respetamos tu privacidad conforme a la Ley 1581 de 2012 y el Decreto 1377 de 2013 de Colombia. Los datos recolectados voluntariamente mediante el formulario de contacto o newsletter (nombre y correo electrónico) se usan exclusivamente para responder consultas o enviar recomendaciones solicitadas.',
        },
        {
          h: '2. Datos que no solicitamos',
          p: 'CASA EN ORDEN no solicita, almacena ni procesa información bancaria, números de tarjeta de crédito ni datos de pago. Toda transacción comercial se realiza directamente en las plataformas externas de las tiendas recomendadas.',
        },
        {
          h: '3. Derechos del titular',
          p: 'Puedes solicitar en cualquier momento la actualización, rectificación o eliminación de tus datos escribiendo a contacto@casaenorden.co.',
        },
      ],
    },
    cookies: {
      title: 'Política de cookies',
      seoDesc: 'Información sobre el uso de cookies esenciales y preferencias locales en CASA EN ORDEN.',
      sections: [
        {
          h: '1. Qué son y para qué las usamos',
          p: 'Utilizamos almacenamiento local y cookies esenciales para recordar tus productos guardados en favoritos, respetar tu preferencia de consentimiento y medir de forma agregada y anónima las visitas a nuestras guías.',
        },
        {
          h: '2. Enlaces hacia tiendas externas',
          p: 'Al hacer clic en un enlace afiliado verificado hacia comercios aliados (como Mercado Libre Colombia o Hotmart), la tienda de destino puede utilizar sus propias cookies de seguimiento de afiliación conforme a sus políticas.',
        },
      ],
    },
    terminos: {
      title: 'Términos y condiciones',
      seoDesc: 'Condiciones de uso de la plataforma de recomendaciones CASA EN ORDEN.',
      sections: [
        {
          h: '1. Naturaleza informativa de la plataforma',
          p: 'CASA EN ORDEN es una plataforma editorial de descubrimiento y curaduría de productos para el hogar. No somos vendedores directos, no mantenemos inventario propio y no asumimos garantías comerciales ni logísticas sobre compras efectuadas en sitios de terceros.',
        },
        {
          h: '2. Precios, disponibilidad y contenido demostrativo',
          p: 'Los precios de referencia en pesos colombianos (COP) y la disponibilidad final dependen exclusivamente de la tienda de destino en el momento de la visita. Los registros marcados como "Demo" o "Producto de prueba" cumplen una función ilustrativa dentro del catálogo.',
        },
      ],
    },
    'aviso-afiliados': {
      title: 'Aviso de afiliados y transparencia',
      seoDesc: 'Declaración transparente sobre marketing de afiliados en CASA EN ORDEN.',
      sections: [
        {
          h: '1. Cómo funciona nuestra monetización',
          p: 'CASA EN ORDEN puede recibir una comisión por compras elegibles realizadas a través de determinados enlaces hacia programas compatibles como Mercado Libre Afiliados, Hotmart u otras tiendas aliadas. Esto nunca representa un costo adicional para el visitante.',
        },
        {
          h: '2. Independencia editorial y veracidad',
          p: 'No afirmamos que un enlace genera comisión si no está verificado en el programa correspondiente, ni publicamos enlaces comerciales ficticios. Todos los enlaces externos comerciales incluyen los atributos técnicos recomendados (rel="sponsored nofollow noopener").',
        },
      ],
    },
  };

  const doc = contentMap[type];

  useEffect(() => {
    updateSEO({
      title: `${doc.title} | CASA EN ORDEN`,
      description: doc.seoDesc,
    });
  }, [doc, updateSEO]);

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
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
        <span className="text-[#383A34] font-medium">{doc.title}</span>
      </nav>

      <div className="bg-white border border-[#DED1BF] rounded-2xl p-6 sm:p-10 space-y-6">
        <h1 className="font-serif text-3xl font-semibold text-[#383A34]">{doc.title}</h1>
        {doc.sections.map((sec, idx) => (
          <section key={idx} className="space-y-2 pt-2">
            <h2 className="font-serif text-xl font-medium text-[#383A34]">{sec.h}</h2>
            <p className="text-sm sm:text-base text-[#383A34]/85 leading-relaxed">{sec.p}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
