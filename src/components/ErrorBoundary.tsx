import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error in ErrorBoundary:", error, errorInfo);
  }

  public render() {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error: TS bug with useDefineForClassFields and React.Component generics
    const props = (this as { props: Props }).props;
    const state = this.state as State;

    if (state.hasError) {
      if (props.fallback) {
        return props.fallback;
      }
      return (
        <div className="min-h-screen bg-cream flex items-center justify-center p-5">
          <div className="max-w-md w-full bg-white p-8 rounded-[24px] shadow-sm border border-[#c4c7c7]/30 text-center flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center text-red-500 mb-2">
              <AlertTriangle size={32} />
            </div>
            <h1 className="font-serif text-3xl italic text-charcoal tracking-wide">
              Ocurrió un error inesperado
            </h1>
            <p className="font-sans text-sm text-muted-gray mb-4">
              Hemos registrado el problema y nuestro equipo ya está trabajando en solucionarlo.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="flex items-center gap-2 bg-charcoal text-cream hover:bg-brand-pink hover:text-white transition-colors px-6 py-3 rounded-full font-sans text-xs font-bold tracking-widest uppercase cursor-pointer"
            >
              <RefreshCw size={14} />
              Recargar la página
            </button>
            {process.env.NODE_ENV !== "production" && state.error && (
              <div className="mt-6 text-left w-full bg-gray-50 p-4 rounded-lg overflow-x-auto">
                <p className="text-red-600 font-mono text-xs font-bold mb-2">Detalles del Error (Solo Desarrollo):</p>
                <pre className="text-[10px] text-gray-700 font-mono">
                  {state.error.toString()}
                </pre>
              </div>
            )}
          </div>
        </div>
      );
    }

    return props.children;
  }
}

export default ErrorBoundary;
