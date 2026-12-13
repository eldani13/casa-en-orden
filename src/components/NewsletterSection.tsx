import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { subscribeNewsletter } from '../lib/firestoreRepo';
import { FIELD_LIMITS } from '../lib/utils';

export function NewsletterSection({ source = 'home' }: { source?: string }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!FIELD_LIMITS.emailPattern.test(cleanEmail)) {
      setError('Por favor ingresa un correo electrónico válido.');
      return;
    }
    if (!consent) {
      setError('Debes aceptar la política de privacidad para suscribirte.');
      return;
    }

    setSubmitting(true);
    try {
      await subscribeNewsletter({ email: cleanEmail, name, consent: true, source });
      setSuccess(true);
      setEmail('');
      setName('');
      setConsent(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos completar tu suscripción.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="newsletter-title" className="py-12 sm:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-[#DED1BF] rounded-2xl p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs uppercase tracking-[0.16em] text-[#9A8066] mb-2">Newsletter editorial</p>
            <h2 id="newsletter-title" className="font-serif text-2xl sm:text-3xl font-semibold text-[#383A34] mb-3">
              Inspírate para renovar tu hogar.
            </h2>
            <p className="text-sm sm:text-base text-[#383A34]/80 leading-relaxed max-w-xl">
              Recibe recomendaciones, novedades e ideas para transformar tus espacios. Sin correo no deseado y con baja en un clic.
            </p>
          </div>

          <div className="lg:col-span-6">
            {success ? (
              <div className="p-5 bg-[#F5F0E8] border border-[#687565]/40 rounded-xl flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#687565] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#383A34]">Suscripción registrada</p>
                  <p className="text-xs text-[#383A34]/80 mt-1">
                    Gracias por unirte a CASA EN ORDEN. Pronto recibirás nuestras próximas guías de orden y hogar.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor={`nl-name-${source}`} className="sr-only">Nombre opcional</label>
                    <input
                      id={`nl-name-${source}`}
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={80}
                      placeholder="Tu nombre (opcional)"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F5F0E8]/60 border border-[#DED1BF] rounded-lg text-[#383A34] placeholder:text-[#9A8066]/80 focus:outline-none focus:border-[#687565]"
                    />
                  </div>
                  <div>
                    <label htmlFor={`nl-email-${source}`} className="sr-only">Correo electrónico</label>
                    <input
                      id={`nl-email-${source}`}
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      maxLength={160}
                      placeholder="tu@correo.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F5F0E8]/60 border border-[#DED1BF] rounded-lg text-[#383A34] placeholder:text-[#9A8066]/80 focus:outline-none focus:border-[#687565]"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#383A34]/80 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 accent-[#687565] rounded"
                  />
                  <span>
                    Autorizo el tratamiento de mi correo para recibir recomendaciones e ideas de CASA EN ORDEN conforme a la Política de privacidad.
                  </span>
                </label>

                {error && <p className="text-xs text-[#8C3B2B] font-medium">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-6 py-2.5 bg-[#687565] text-white text-xs font-medium tracking-wide rounded-lg hover:bg-[#576354] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'SUSCRIBIENDO...' : 'SUSCRIBIRME'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
