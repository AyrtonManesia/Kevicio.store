import React from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate, Link } from "react-router-dom";
import { ShieldCheck, LogOut, Package, ArrowRight, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AccountPage() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);

  if (!profile) return null;

  return (
    <div className="mx-auto max-w-[800px] w-full px-5 py-12 flex-grow font-sans">
      <Helmet>
        <title>Mi Cuenta — KeVICIO.store</title>
      </Helmet>

      <div className="mb-10 text-center">
        <h1 className="font-serif text-3xl italic text-charcoal tracking-wide mb-2">
          Mi Cuenta
        </h1>
        <p className="font-sans text-xs text-muted-gray uppercase tracking-widest font-light">
          Panel de coleccionista
        </p>
      </div>

      <div className="grid md:grid-cols-12 gap-8">
        {/* Profile Card */}
        <div className="md:col-span-5 bg-white border border-[#c4c7c7] p-6 rounded-[18px] flex flex-col items-center text-center shadow-xs">
          <div className="w-20 h-20 bg-charcoal text-cream rounded-full flex items-center justify-center text-2xl font-serif font-bold uppercase mb-4 border border-[#c4c7c7]/20 select-none">
            {profile.name.charAt(0)}
          </div>
          <h2 className="text-lg font-semibold text-charcoal truncate max-w-full">{profile.name}</h2>
          <p className="text-xs text-muted-gray mb-1">{profile.email}</p>
          <span className="bg-brand-pink-light/30 text-brand-pink text-[10px] font-bold px-3 py-1 uppercase tracking-widest rounded-full mb-6">
            {profile.role}
          </span>

          <div className="w-full flex flex-col gap-2">
            {(profile.role === "Administrador" || profile.role === "Empleado") && (
              <button
                onClick={() => navigate("/admin")}
                className="w-full bg-charcoal text-cream hover:bg-muted-gray font-semibold text-xs py-3 px-4 uppercase tracking-widest rounded-md flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-xs"
              >
                <ShieldCheck size={14} />
                Panel Admin
              </button>
            )}

            <button
              onClick={() => {
                signOut();
                navigate("/");
              }}
              className="w-full bg-transparent hover:bg-red-50 text-red-600 border border-red-200 font-semibold text-xs py-3 px-4 uppercase tracking-widest rounded-md flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <LogOut size={14} />
              Cerrar Sesión
            </button>
          </div>
        </div>

        {/* Orders list mock / info */}
        <div className="md:col-span-7 bg-[#fbf9f8] border border-[#c4c7c7] p-6 rounded-[18px] flex flex-col gap-4">
          <h3 className="font-serif text-lg italic text-charcoal border-b border-[#c4c7c7]/50 pb-2 mb-2 flex items-center gap-2">
            <Package size={18} strokeWidth={1.5} />
            Tus Adquisiciones Recientes
          </h3>

          <div className="flex-grow flex flex-col items-center justify-center text-center py-12 px-4 border border-dashed border-[#c4c7c7] rounded-md bg-white">
            <p className="font-serif text-sm italic text-muted-gray mb-1">No hay pedidos registrados.</p>
            <p className="text-[10px] text-muted-gray uppercase tracking-wider mb-6 font-light">Comienza a armar tu colección</p>
            <button
              onClick={() => navigate("/")}
              className="bg-charcoal text-cream text-[10px] font-bold tracking-widest uppercase py-3 px-6 rounded-md hover:bg-brand-pink hover:text-white transition-all cursor-pointer"
            >
              Comprar Ahora
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
