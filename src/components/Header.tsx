import React, { useState } from "react";
import { Menu, ShoppingBag, Heart, Search, X, Trash2, User, ShieldCheck, LogOut } from "lucide-react";
import { CartItem, Product, Category } from "../types";
import { useAuth } from "../context/AuthContext";
import BrandLogo from "./BrandLogo";
import { useCurrency } from "../context/CurrencyContext";
import { CurrencyCode, CURRENCIES } from "../lib/currency";

interface HeaderProps {
  categories: Category[];
  cart: CartItem[];
  onOpenCart: () => void;
  favorites: Product[];
  onOpenFavorites: () => void;
  onSelectCategory: (category: string) => void;
  currentCategory: string;
  onOpenAuth: () => void;
  onNavigateTo: (view: "shop" | "admin") => void;
  currentView: "shop" | "admin";
}

export default function Header({
  categories,
  cart,
  onOpenCart,
  favorites,
  onOpenFavorites,
  onSelectCategory,
  currentCategory,
  onOpenAuth,
  onNavigateTo,
  currentView
}: HeaderProps) {
  const { user, profile, signOut } = useAuth();
  const { activeCurrency, setActiveCurrency } = useCurrency();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const navCategories = [
    { label: "Todas las Colecciones", id: "All" },
    ...categories.map((cat) => ({ label: cat.name, id: cat.id }))
  ];

  return (
    <>
      <header className="sticky top-0 z-[100] w-full border-b border-[#c4c7c7] bg-[#fbf9f8]/95 backdrop-blur-md transition-all duration-300">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 md:px-16">
          {/* Left Action: Mobile Hamburger & Desktop Collections Link */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex items-center gap-2 cursor-pointer text-charcoal hover:opacity-70 transition-all duration-300"
              aria-label="Toggle Menu"
            >
              <Menu size={20} strokeWidth={1.5} />
              <span className="hidden md:block font-sans text-xs font-semibold tracking-[0.2em] uppercase">
                Menú
              </span>
            </button>
          </div>

          {/* Center: Brand Logo */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onSelectCategory("All");
            }}
            className="cursor-pointer hover:opacity-90 transition-opacity"
          >
            <BrandLogo size="md" />
          </a>

          {/* Right Action: Search, Favorites, Shopping Bag */}
          <div className="flex items-center gap-4 md:gap-6">
            <button 
              onClick={() => {
                onNavigateTo("shop");
                onSelectCategory("All");
              }}
              className="hidden md:block font-sans text-xs font-semibold tracking-[0.2em] text-muted-gray hover:text-charcoal uppercase cursor-pointer"
            >
              Buscar
            </button>
            
            {/* Favorites Icon */}
            <button
              onClick={onOpenFavorites}
              className="relative flex items-center justify-center cursor-pointer text-charcoal hover:text-brand-pink transition-all duration-300"
              aria-label="Favorites"
            >
              <Heart 
                size={20} 
                strokeWidth={1.5} 
                className={favorites.length > 0 ? "fill-brand-pink text-brand-pink" : ""} 
              />
              {favorites.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center bg-brand-pink text-[9px] font-bold text-white rounded-full">
                  {favorites.length}
                </span>
              )}
            </button>

            {/* Shopping Bag Icon */}
            <button
              onClick={onOpenCart}
              className="relative flex items-center justify-center cursor-pointer text-charcoal hover:text-brand-pink transition-all duration-300"
              aria-label="Cart"
            >
              <ShoppingBag size={20} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center bg-brand-pink text-[9px] font-bold text-white rounded-full">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Currency Selector */}
            <div className="relative flex items-center border-l border-[#c4c7c7]/60 pl-3 md:pl-4">
              <select
                value={activeCurrency}
                onChange={(e) => setActiveCurrency(e.target.value as CurrencyCode)}
                className="appearance-none bg-transparent text-xs font-sans font-semibold tracking-wider text-charcoal hover:text-brand-pink focus:outline-none cursor-pointer pr-4"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute right-0 flex items-center text-charcoal">
                <svg className="w-3 h-3 fill-current" viewBox="0 0 20 20">
                  <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                </svg>
              </div>
            </div>

            {/* User Session & Admin Controls */}
            {profile ? (
              <div className="flex items-center gap-3 border-l border-[#c4c7c7]/60 pl-3">
                {/* Admin/Employee Quick Access Toggle */}
                {(profile.role === "Administrador" || profile.role === "Empleado") && (
                  <button
                    onClick={() => onNavigateTo(currentView === "admin" ? "shop" : "admin")}
                    className={`flex items-center gap-1 px-2.5 py-1.5 font-sans text-[10px] font-bold tracking-widest uppercase transition-all cursor-pointer rounded-xs border ${
                      currentView === "admin"
                        ? "bg-charcoal text-cream border-charcoal"
                        : "bg-cream text-charcoal border-charcoal/30 hover:border-charcoal"
                    }`}
                  >
                    <ShieldCheck size={11} />
                    <span className="hidden sm:inline">{currentView === "admin" ? "Tienda" : "Panel Admin"}</span>
                  </button>
                )}

                {/* Profile Display / Logout */}
                <div className="flex items-center gap-2">
                  <div 
                    title={`${profile.name} (${profile.role})`}
                    className="w-7 h-7 bg-charcoal text-cream rounded-full flex items-center justify-center text-xs font-serif font-bold uppercase select-none border border-cream/10"
                  >
                    {profile.name.charAt(0)}
                  </div>
                  <button
                    onClick={signOut}
                    title="Cerrar Sesión"
                    className="p-1.5 text-muted-gray hover:text-[#ba1a1a] transition-colors cursor-pointer"
                    aria-label="Cerrar Sesión"
                  >
                    <LogOut size={13} />
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 font-sans text-xs font-semibold tracking-wider uppercase text-charcoal hover:opacity-75 transition-opacity cursor-pointer border-l border-[#c4c7c7]/60 pl-3"
              >
                <User size={15} strokeWidth={1.5} />
                <span className="hidden md:inline">Acceder</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[150] flex bg-black/40 backdrop-blur-xs transition-opacity duration-300">
          <div className="relative flex h-full w-full max-w-[320px] flex-col bg-cream p-8 text-charcoal shadow-2xl transition-transform duration-300 ease-out border-r border-[#c4c7c7]">
            {/* Close Button */}
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-6 right-6 cursor-pointer text-charcoal hover:opacity-70"
            >
              <X size={20} strokeWidth={1.5} />
            </button>

            {/* Header in Menu */}
            <div className="mb-12 mt-4 flex flex-col items-start gap-1">
              <a 
                href="/" 
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  onSelectCategory("All");
                }}
                className="self-start"
              >
                <BrandLogo size="md" align="left" />
              </a>
              <p className="mt-1 font-sans text-[9px] tracking-widest text-muted-gray uppercase">
                ARCHIVO DE MODA Y DISEÑO
              </p>
            </div>

            {/* Categories List */}
            <div className="flex flex-col gap-6">
              <span className="font-sans text-[10px] font-bold tracking-[0.2em] text-muted-gray uppercase">
                Colecciones
              </span>
              <nav className="flex flex-col gap-4">
                {navCategories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      onSelectCategory(cat.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`text-left font-serif text-lg tracking-wide transition-all duration-300 cursor-pointer ${
                      (cat.id === "All" && currentCategory === "All") || currentCategory === cat.id
                        ? "text-charcoal italic underline underline-offset-4"
                        : "text-muted-gray hover:text-charcoal hover:italic"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </nav>
            </div>

            {/* Bottom Menu Info */}
            <div className="mt-auto pt-8 border-t border-[#c4c7c7] flex flex-col gap-3">
              <a href="#" className="font-sans text-xs text-muted-gray hover:text-charcoal transition-colors">
                Sostenibilidad
              </a>
              <a href="#" className="font-sans text-xs text-muted-gray hover:text-charcoal transition-colors">
                Envíos y Devoluciones
              </a>
              <a href="#" className="font-sans text-xs text-muted-gray hover:text-charcoal transition-colors">
                Contacto
              </a>
              <p className="mt-4 font-sans text-[9px] tracking-widest text-muted-gray uppercase">
                Est. 1994 • Archivo Vintage
              </p>
            </div>
          </div>
          
          {/* Click outside to close */}
          <div
            className="flex-grow cursor-pointer"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}
    </>
  );
}
