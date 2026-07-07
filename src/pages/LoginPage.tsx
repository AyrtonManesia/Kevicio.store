import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, Sparkles, Key, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { signIn, isSupabaseMode } = useAuth();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleQuickFill = (presetEmail: string, presetPass: string) => {
    setEmail(presetEmail);
    setPassword(presetPass);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await signIn(email, password);
      if (res.success) {
        setSuccess("¡Bienvenido al Archivo!");
        setTimeout(() => {
          navigate("/account");
        }, 1000);
      } else {
        setError(res.error || "Ocurrió un error al iniciar sesión.");
      }
    } catch (err: any) {
      setError("Error inesperado en el sistema.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[480px] w-full px-5 py-16 flex-grow">
      <Helmet>
        <title>Iniciar Sesión — KeVICIO.store</title>
        <meta name="description" content="Accede a tu cuenta de coleccionista en KeVICIO.store para gestionar tus pedidos y prendas." />
      </Helmet>

      <div className="bg-cream text-charcoal border border-[#c4c7c7] shadow-xl flex flex-col overflow-hidden rounded-md">
        <div className={`w-full py-2 px-4 text-[10px] tracking-wider text-center font-sans font-semibold flex items-center justify-center gap-1.5 ${
          isSupabaseMode 
            ? "bg-[#0f8a5f]/10 text-[#0f8a5f] border-b border-[#0f8a5f]/20" 
            : "bg-amber-500/10 text-amber-800 border-b border-amber-500/20"
        }`}>
          <Sparkles size={11} className={isSupabaseMode ? "animate-pulse" : ""} />
          {isSupabaseMode ? "CONECTADO A SUPABASE AUTH (REAL)" : "MODO DE DEMOSTRACIÓN LOCAL"}
        </div>

        <div className="p-6 md:p-8 pt-8">
          <div className="mb-6 text-center">
            <h1 className="font-serif text-2xl font-normal tracking-wide italic text-charcoal">
              Iniciar Sesión
            </h1>
            <p className="font-sans text-[11px] text-muted-gray mt-1 uppercase tracking-widest font-light">
              Acceso para coleccionistas
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-[#ba1a1a]/5 border border-[#ba1a1a]/20 text-xs font-sans text-[#ba1a1a] rounded-xs flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ba1a1a] flex-shrink-0" />
              <p className="flex-grow">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-[#0f8a5f]/5 border border-[#0f8a5f]/20 text-xs font-sans text-[#0f8a5f] rounded-xs flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0f8a5f] flex-shrink-0" />
              <p className="flex-grow font-medium">{success}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-sans text-[10px] uppercase tracking-wider text-muted-gray font-medium">
                Correo Electrónico
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-muted-gray">
                  <Mail size={14} />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ejemplo@kevicio.store"
                  className="w-full bg-white border border-[#c4c7c7] py-2.5 pl-9 pr-4 font-sans text-xs focus:outline-none focus:border-charcoal text-charcoal transition-colors rounded-xs"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-sans text-[10px] uppercase tracking-wider text-muted-gray font-medium">
                Contraseña
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-muted-gray">
                  <Lock size={14} />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white border border-[#c4c7c7] py-2.5 pl-9 pr-4 font-sans text-xs focus:outline-none focus:border-charcoal text-charcoal transition-colors rounded-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-charcoal text-cream font-sans text-xs font-bold tracking-widest uppercase py-3.5 px-6 hover:bg-muted-gray transition-colors cursor-pointer w-full flex items-center justify-center gap-2 mt-2 shadow-sm rounded-xs disabled:opacity-50"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-cream border-t-transparent rounded-full animate-spin" />
              ) : (
                <>Iniciar Sesión <ArrowRight size={14} /></>
              )}
            </button>
          </form>

          {!isSupabaseMode && (
            <div className="mt-6 p-4 bg-[#f5f3f3] border border-[#c4c7c7]/60 rounded-xs">
              <span className="font-sans text-[9px] font-bold tracking-widest text-muted-gray uppercase block mb-2 flex items-center gap-1">
                <Key size={10} /> Credenciales Rápidas de Prueba
              </span>
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-sans font-semibold text-charcoal text-[11px]">Admin:</span>
                  <button
                    type="button"
                    onClick={() => handleQuickFill("admin@keVICIO.store", "admin123")}
                    className="font-sans text-[10px] text-muted-gray hover:text-charcoal underline cursor-pointer"
                  >
                    Cargar
                  </button>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-sans font-semibold text-charcoal text-[11px]">Empleado:</span>
                  <button
                    type="button"
                    onClick={() => handleQuickFill("empleado@keVICIO.store", "empleado123")}
                    className="font-sans text-[10px] text-muted-gray hover:text-charcoal underline cursor-pointer"
                  >
                    Cargar
                  </button>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-sans font-semibold text-charcoal text-[11px]">Cliente:</span>
                  <button
                    type="button"
                    onClick={() => handleQuickFill("cliente@keVICIO.store", "cliente123")}
                    className="font-sans text-[10px] text-muted-gray hover:text-charcoal underline cursor-pointer"
                  >
                    Cargar
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 text-center border-t border-[#c4c7c7]/40 pt-4">
            <p className="font-sans text-xs text-muted-gray">
              ¿No tienes una cuenta?{" "}
              <Link
                to="/register"
                className="font-semibold text-charcoal hover:underline"
              >
                Regístrate aquí
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
