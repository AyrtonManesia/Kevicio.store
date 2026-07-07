import React, { useState } from "react";
import { X, Lock, Mail, User, Shield, Sparkles, Key, ArrowRight, CheckCircle2 } from "lucide-react";
import { useAuth, UserRole } from "../context/AuthContext";

interface AuthModalProps {
  onClose: () => void;
  initialMode?: "signin" | "signup" | "recovery";
}

export default function AuthModal({
  onClose,
  initialMode = "signin"
}: AuthModalProps) {
  const { signIn, signUp, resetPassword, isSupabaseMode } = useAuth();
  
  const [mode, setMode] = useState<"signin" | "signup" | "recovery">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<UserRole>("Cliente");
  
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Quick fill simulated credentials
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
      if (mode === "signin") {
        const res = await signIn(email, password);
        if (res.success) {
          setSuccess("¡Bienvenido al Archivo!");
          setTimeout(() => {
            onClose();
          }, 1000);
        } else {
          setError(res.error || "Ocurrió un error al iniciar sesión.");
        }
      } else if (mode === "signup") {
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
        const res = await signUp(email, password, name, role);
        if (res.success) {
          if (isSupabaseMode) {
            setSuccess("¡Registro exitoso! Por favor verifica tu correo electrónico.");
          } else {
            setSuccess("¡Registro exitoso! Sesión iniciada.");
            setTimeout(() => {
              onClose();
            }, 1500);
          }
        } else {
          setError(res.error || "Error al crear la cuenta.");
        }
      } else if (mode === "recovery") {
        const res = await resetPassword(email);
        if (res.success) {
          setSuccess(
            isSupabaseMode
              ? "Enlace de restablecimiento enviado. Revisa tu correo."
              : "Simulación de recuperación: Enlace de restablecimiento generado con éxito."
          );
        } else {
          setError(res.error || "No se pudo procesar la solicitud.");
        }
      }
    } catch (err: any) {
      setError("Error inesperado en el sistema.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
      {/* Back click to close */}
      <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

      {/* Modal Card container */}
      <div className="relative w-full max-w-[480px] bg-cream text-charcoal border border-[#c4c7c7] shadow-2xl flex flex-col z-10 overflow-hidden rounded-xs">
        {/* Connection Mode Indicator Banner */}
        <div className={`w-full py-2 px-4 text-[10px] tracking-wider text-center font-sans font-semibold flex items-center justify-center gap-1.5 ${
          isSupabaseMode 
            ? "bg-[#0f8a5f]/10 text-[#0f8a5f] border-b border-[#0f8a5f]/20" 
            : "bg-amber-500/10 text-amber-800 border-b border-amber-500/20"
        }`}>
          <Sparkles size={11} className={isSupabaseMode ? "animate-pulse" : ""} />
          {isSupabaseMode 
            ? "CONECTADO A SUPABASE AUTH (REAL)" 
            : "MODO DE DEMOSTRACIÓN LOCAL ACTIVO"
          }
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-11 right-5 p-2 text-charcoal hover:opacity-75 transition-colors cursor-pointer z-20"
          aria-label="Cerrar"
        >
          <X size={18} strokeWidth={1.5} />
        </button>

        <div className="p-6 md:p-8 pt-8">
          {/* Header */}
          <div className="mb-6 text-center">
            <h2 className="font-serif text-2xl font-normal tracking-wide italic text-charcoal">
              {mode === "signin" && "Iniciar Sesión"}
              {mode === "signup" && "Crear Cuenta"}
              {mode === "recovery" && "Restablecer Contraseña"}
            </h2>
            <p className="font-sans text-[11px] text-muted-gray mt-1 uppercase tracking-widest">
              {mode === "signin" && "Acceso para coleccionistas"}
              {mode === "signup" && "Únete al estudio de archivo"}
              {mode === "recovery" && "Recuperación de cuenta"}
            </p>
          </div>

          {/* Feedback Messages */}
          {error && (
            <div className="mb-4 p-3 bg-[#ba1a1a]/5 border border-[#ba1a1a]/20 text-xs font-sans text-[#ba1a1a] rounded-xs flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ba1a1a] flex-shrink-0" />
              <p className="flex-grow">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-[#0f8a5f]/5 border border-[#0f8a5f]/20 text-xs font-sans text-[#0f8a5f] rounded-xs flex items-center gap-2">
              <CheckCircle2 size={14} className="text-[#0f8a5f] flex-shrink-0" />
              <p className="flex-grow font-medium">{success}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === "signup" && (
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
            )}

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

            {mode !== "recovery" && (
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <label className="font-sans text-[10px] uppercase tracking-wider text-muted-gray font-medium">
                    Contraseña
                  </label>
                  {mode === "signin" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode("recovery");
                        setError(null);
                        setSuccess(null);
                      }}
                      className="font-sans text-[10px] text-muted-gray hover:text-charcoal transition-colors cursor-pointer"
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  )}
                </div>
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
            )}

            {mode === "signup" && (
              <div className="flex flex-col gap-1.5">
                <label className="font-sans text-[10px] uppercase tracking-wider text-muted-gray font-medium flex items-center gap-1">
                  <Shield size={11} /> Rol en el Sistema (Para pruebas de permisos)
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
            )}

            <button
              type="submit"
              disabled={loading}
              className="bg-charcoal text-cream font-sans text-xs font-bold tracking-widest uppercase py-3.5 px-6 hover:bg-muted-gray transition-colors cursor-pointer w-full flex items-center justify-center gap-2 mt-2 shadow-sm rounded-xs disabled:opacity-50"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-cream border-t-transparent rounded-full animate-spin" />
              ) : mode === "signin" ? (
                <>Iniciar Sesión <ArrowRight size={14} /></>
              ) : mode === "signup" ? (
                <>Crear Cuenta <ArrowRight size={14} /></>
              ) : (
                <>Enviar Instrucciones <ArrowRight size={14} /></>
              )}
            </button>
          </form>

          {/* Quick-fill testing panel (ONLY if not configured with actual Supabase, to assist user testing!) */}
          {!isSupabaseMode && mode === "signin" && (
            <div className="mt-6 p-4 bg-[#f5f3f3] border border-[#c4c7c7]/60 rounded-xs">
              <span className="font-sans text-[9px] font-bold tracking-widest text-muted-gray uppercase block mb-2 flex items-center gap-1">
                <Key size={10} /> Credenciales de Prueba Rápidas
              </span>
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-sans font-semibold text-charcoal text-[11px]">Administrador:</span>
                  <button
                    type="button"
                    onClick={() => handleQuickFill("admin@keVICIO.store", "admin123")}
                    className="font-sans text-[10px] text-muted-gray hover:text-charcoal underline cursor-pointer"
                  >
                    Cargar cuenta
                  </button>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-sans font-semibold text-charcoal text-[11px]">Empleado:</span>
                  <button
                    type="button"
                    onClick={() => handleQuickFill("empleado@keVICIO.store", "empleado123")}
                    className="font-sans text-[10px] text-muted-gray hover:text-charcoal underline cursor-pointer"
                  >
                    Cargar cuenta
                  </button>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-sans font-semibold text-charcoal text-[11px]">Cliente:</span>
                  <button
                    type="button"
                    onClick={() => handleQuickFill("cliente@keVICIO.store", "cliente123")}
                    className="font-sans text-[10px] text-muted-gray hover:text-charcoal underline cursor-pointer"
                  >
                    Cargar cuenta
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Bottom toggle link */}
          <div className="mt-6 text-center border-t border-[#c4c7c7]/40 pt-4">
            {mode === "signin" ? (
              <p className="font-sans text-xs text-muted-gray">
                ¿No tienes cuenta?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup");
                    setError(null);
                    setSuccess(null);
                  }}
                  className="font-semibold text-charcoal hover:underline cursor-pointer"
                >
                  Regístrate aquí
                </button>
              </p>
            ) : mode === "signup" ? (
              <p className="font-sans text-xs text-muted-gray">
                ¿Ya tienes una cuenta?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("signin");
                    setError(null);
                    setSuccess(null);
                  }}
                  className="font-semibold text-charcoal hover:underline cursor-pointer"
                >
                  Inicia sesión
                </button>
              </p>
            ) : (
              <p className="font-sans text-xs text-muted-gray">
                <button
                  type="button"
                  onClick={() => {
                    setMode("signin");
                    setError(null);
                    setSuccess(null);
                  }}
                  className="font-semibold text-charcoal hover:underline cursor-pointer flex items-center justify-center gap-1 mx-auto"
                >
                  Volver al inicio de sesión
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
