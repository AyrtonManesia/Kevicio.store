import React from "react";
import { useAuth, UserRole } from "../context/AuthContext";
import { ShieldAlert, Lock, ArrowRight } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  onShowAuth: () => void;
}

export default function ProtectedRoute({
  children,
  allowedRoles,
  onShowAuth
}: ProtectedRouteProps) {
  const { user, profile, loading } = useAuth();

  // If loading user or profile, show elegant skeletal state
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] py-12">
        <div className="w-10 h-10 border-2 border-charcoal border-t-transparent rounded-full animate-spin mb-4" />
        <p className="font-serif italic text-sm text-muted-gray">Verificando credenciales de archivo...</p>
      </div>
    );
  }

  // If user is not authenticated, show a gorgeous elegant Access Restricted screen
  if (!user || !profile) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 bg-cream border border-[#c4c7c7] text-center flex flex-col items-center gap-5 shadow-xs">
        <div className="w-12 h-12 bg-charcoal/5 rounded-full flex items-center justify-center text-charcoal">
          <Lock size={20} strokeWidth={1.5} />
        </div>
        <div>
          <h3 className="font-serif text-2xl italic text-charcoal">Acceso Reservado</h3>
          <p className="font-sans text-xs text-muted-gray mt-1.5 leading-relaxed font-light">
            Esta sección requiere autenticación. Por favor, inicia sesión con tus credenciales de coleccionista.
          </p>
        </div>
        <button
          onClick={onShowAuth}
          className="bg-charcoal text-cream font-sans text-xs font-semibold tracking-widest uppercase py-3.5 px-6 hover:bg-muted-gray transition-colors cursor-pointer w-full flex items-center justify-center gap-2"
        >
          Iniciar Sesión <ArrowRight size={14} />
        </button>
      </div>
    );
  }

  // If user is authenticated but doesn't have the correct roles
  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    return (
      <div className="max-w-lg mx-auto my-12 p-8 bg-cream border border-[#ba1a1a]/30 text-center flex flex-col items-center gap-5 shadow-xs">
        <div className="w-12 h-12 bg-[#ba1a1a]/5 text-[#ba1a1a] rounded-full flex items-center justify-center">
          <ShieldAlert size={20} strokeWidth={1.5} />
        </div>
        <div>
          <h3 className="font-serif text-2xl italic text-charcoal">Permisos Insuficientes</h3>
          <p className="font-sans text-xs text-muted-gray mt-1.5 leading-relaxed font-light">
            Tu cuenta tiene el rol de <strong className="text-charcoal font-medium">{profile.role}</strong>. Para acceder a esta sección se requiere un perfil de <strong className="text-charcoal font-medium">{allowedRoles.join(" o ")}</strong>.
          </p>
        </div>
        <div className="w-full flex flex-col gap-2.5">
          <button
            onClick={onShowAuth}
            className="bg-charcoal text-cream font-sans text-xs font-semibold tracking-widest uppercase py-3.5 px-6 hover:bg-muted-gray transition-colors cursor-pointer w-full"
          >
            Cambiar de Cuenta
          </button>
          <div className="font-sans text-[10px] text-muted-gray leading-normal max-w-sm mx-auto">
            Nota: Si estás probando la plataforma, puedes iniciar sesión con <strong>admin@keVICIO.store</strong> (Contraseña: <strong>admin123</strong>) para acceder al panel administrativo de forma instantánea.
          </div>
        </div>
      </div>
    );
  }

  // All authorized, render the children!
  return <>{children}</>;
}
