import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F0E8] text-[#383A34] flex items-center justify-center px-6">
          <div className="max-w-lg w-full bg-white border border-[#DED1BF] rounded-xl p-8 text-center">
            <p className="text-xs uppercase tracking-[0.18em] text-[#9A8066] mb-3">
              CASA EN ORDEN
            </p>
            <h1 className="font-serif text-2xl font-semibold text-[#383A34] mb-3">
              Ocurrió un inconveniente al cargar la vista
            </h1>
            <p className="text-sm text-[#383A34]/80 mb-6 leading-relaxed">
              Puedes recargar la página para restablecer la conexión con el catálogo.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[#687565] text-white text-sm font-medium rounded-lg hover:bg-[#576354] transition-colors cursor-pointer"
            >
              Recargar sitio
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
