import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, User, Shield, Sparkles, ArrowRight } from "lucide-react";
import { useAuth, UserRole } from "../context/AuthContext";

export default function RegisterPage() {
  const { signUp, isSupabaseMode } = useAuth();
  const navigate = useNavigate();
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("Cliente");
  
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    if (!name.trim()) {
      setError("El nombre es obligatorio.");
      setLoading(false);
      return;
    }
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      setLoading(false);
      return;
    }

    try {
      const res = await signUp(email, password, name, role);
      if (res.success) {
        if (isSupabaseMode) {
          setSuccess("¡Registro exitoso! Por favor verifica tu correo electrónico.");
        } else {
          setSuccess("¡Registro exitoso! Sesión iniciada.");
          setTimeout(() => {
            navigate("/account");
          }, 1500);
        }
      } else {
        setError(res.error || "Error al crear la cuenta.");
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
        <title>Crear Cuenta — KeVICIO.store</title>
        <meta name="description" content="Regístrate y crea tu cuenta de coleccionista en KeVICIO.store para acceder a preventas exclusivas." />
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
              Crear Cuenta
            </h1>
            <p className="font-sans text-[11px] text-muted-gray mt-1 uppercase tracking-widest font-light">
              Únete al estudio de archivo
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
                Nombre Completo
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-muted-gray">
                  <User size={14} />
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Sofía Martínez"
                  className="w-full bg-white border border-[#c4c7c7] py-2.5 pl-9 pr-4 font-sans text-xs focus:outline-none focus:border-charcoal text-charcoal transition-colors rounded-xs"
                />
              </div>
            </div>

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

            <div className="flex flex-col gap-1.5">
              <label className="font-sans text-[10px] uppercase tracking-wider text-muted-gray font-medium flex items-center gap-1">
                <Shield size={11} /> Rol en el Sistema (Pruebas de permisos)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["Cliente", "Empleado", "Administrador"] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`py-2 text-[10px] font-sans font-semibold border tracking-wider uppercase transition-all cursor-pointer rounded-xs ${
                      role === r
                        ? "bg-charcoal text-cream border-charcoal"
                        : "bg-white text-muted-gray border-[#c4c7c7] hover:border-charcoal hover:text-charcoal"
                    }`}
                  >
                    {r}
                  </button>
                ))}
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
                <>Crear Cuenta <ArrowRight size={14} /></>
              )}
            </button>
          </form>

          <div className="mt-6 text-center border-t border-[#c4c7c7]/40 pt-4">
            <p className="font-sans text-xs text-muted-gray">
              ¿Ya tienes una cuenta?{" "}
              <Link
                to="/login"
                className="font-semibold text-charcoal hover:underline"
              >
                Inicia sesión
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
