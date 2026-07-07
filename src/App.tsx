import React, { useState, useEffect, Suspense, lazy } from "react";
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowUp, Shield, RefreshCw, Lock, Percent, Sparkles } from "lucide-react";
import { Product, CartItem, Category } from "./types";
import { PRODUCTS, CATEGORIES, BENEFITS, enrichProduct } from "./data";
import Header from "./components/Header";
import CartDrawer from "./components/CartDrawer";
import FavoritesDrawer from "./components/FavoritesDrawer";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import BrandLogo from "./components/BrandLogo";
import { CurrencyProvider } from "./context/CurrencyContext";
import { CurrencyCode } from "./lib/currency";

// Lazy-loaded Pages for performance optimization
const Home = lazy(() => import("./pages/Home"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const CartPage = lazy(() => import("./pages/CartPage"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const WishlistPage = lazy(() => import("./pages/WishlistPage"));
const SearchPage = lazy(() => import("./pages/SearchPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const AccountPage = lazy(() => import("./pages/AccountPage"));
const AdminPanel = lazy(() => import("./components/AdminPanel"));

// Premium Loader State Fallback
const LoadingSpinner = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 bg-cream">
    <div className="relative w-12 h-12">
      <div className="absolute inset-0 rounded-full border-2 border-brand-pink/20" />
      <div className="absolute inset-0 rounded-full border-2 border-t-brand-pink animate-spin" />
    </div>
    <span className="font-sans text-[10px] font-semibold tracking-[0.25em] text-muted-gray uppercase animate-pulse">
      Cargando Archivo...
    </span>
  </div>
);

export default function App() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Scroll to top on every route change (UX improvement)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Stateful dynamic catalog loaded from localStorage (synced with admin)
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem("keVICIO_admin_products");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((p: Product) => enrichProduct(p));
      } catch (e) {
        return PRODUCTS;
      }
    }
    return PRODUCTS;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem("keVICIO_admin_categories");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return CATEGORIES; }
    }
    return CATEGORIES;
  });

  const [storeSettings, setStoreSettings] = useState(() => {
    const defaultSettings = {
      storeName: "KeVICIO Store",
      announcement: "Envíos de cortesía a todo el país • 3 y 6 Cuotas Sin Interés",
      showAnnouncement: true,
      freeShippingLimit: 200,
      currency: "€",
      maintenanceMode: false,
      heroSubtitle: "EL ESTUDIO DE ARCHIVO / VOL. III",
      heroTitle: "Una exploración de la permanencia.",
      heroDescription: "Siluetas refinadas y textiles de herencia. Diseñado para resistir tendencias efímeras, centrándose en el silencio sobre el ruido.",
      heroImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuA53cKPA-g7JQC0sY5dDmF9w2TmUFFYaVUnXFOuFZvUdR_4zK2bKopmnxmx2mzKONBBFmag4E_8n5AiMgfh7i04icEupic7YXUw3WI_vpgFcj3wPFlS1unCJNhUCgexblipCYj0sSyqiNfOxJY6UoGA9yHx7gOXgak5Os4L8IjrJovKD42CgnQ7f1bZTjk0-qWo3Et6_MYUdG-JIByMyE_YzzSKVng59Fy1RTGsjt9RxSgzI4D-FXYe87NumHRszUh1DZYavtK27VTD",
      featuredProductIds: ["1", "9", "3", "12"],
      homepageSections: {
        hero: { id: "hero", name: "Héroe de Portada", visible: true },
        featured: { id: "featured", name: "Prendas Destacadas", visible: true },
        categories: { id: "categories", name: "Categorías de Archivo", visible: true },
        bento_editorial: { id: "bento_editorial", name: "Editoriales & Bento Highlight", visible: true },
        new_arrivals: { id: "new_arrivals", name: "Nuevas Incorporaciones", visible: true },
        seasonal: { id: "seasonal", name: "Colección de Temporada", visible: true },
        best_sellers: { id: "best_sellers", name: "Los Más Vendidos", visible: true },
        promotions: { id: "promotions", name: "Ofertas y Promociones", visible: true },
        recommended: { id: "recommended", name: "Recomendados para Ti", visible: true },
        clearance: { id: "clearance", name: "Liquidación Final", visible: true }
      },
      homepageSectionOrder: ["hero", "featured", "categories", "bento_editorial", "new_arrivals", "seasonal", "best_sellers", "promotions", "recommended", "clearance"]
    };
    const saved = localStorage.getItem("keVICIO_admin_settings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...defaultSettings, ...parsed };
      } catch (e) {
        return defaultSettings;
      }
    }
    return defaultSettings;
  });

  // Global App States
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  
  // Drawer States
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  
  // Newsletter States
  const [email, setEmail] = useState("");
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);

  // Scroll to Top state
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Search and Advanced Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSize, setFilterSize] = useState("All");
  const [filterColor, setFilterColor] = useState("All");
  const [sortBy, setSortBy] = useState("default");

  // Monitor scroll for top button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 600);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Dynamically extract all unique colors
  const availableColors = Array.from(
    new Set(
      products.flatMap((p) => p.colors || [])
    )
  ).sort();

  // Filtered and sorted products list
  const filteredProducts = products
    .filter((p) => {
      if (p.visibleInStore === false) return false;

      if (selectedCategory !== "All") {
        if (p.showInCollections === false) return false;
        const matchesCategory = p.category.toLowerCase() === selectedCategory.toLowerCase() || p.category === selectedCategory;
        if (!matchesCategory) return false;
      }

      if (searchQuery.trim() !== "") {
        if (p.visibleInSearch === false) return false;
        const query = searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(query);
        const matchesDesc = p.description.toLowerCase().includes(query);
        const matchesCat = p.category.toLowerCase().includes(query);
        const matchesColors = p.colors?.some(c => c.toLowerCase().includes(query));
        if (!matchesName && !matchesDesc && !matchesCat && !matchesColors) return false;
      }

      if (filterSize !== "All" && !p.sizes?.includes(filterSize)) return false;
      if (filterColor !== "All" && !p.colors?.some(c => c.toLowerCase() === filterColor.toLowerCase())) return false;

      return true;
    })
    .sort((a, b) => {
      if (sortBy === "price-asc") {
        const pA = a.isSale && a.discountPrice ? a.discountPrice : a.price;
        const pB = b.isSale && b.discountPrice ? b.discountPrice : b.price;
        return pA - pB;
      }
      if (sortBy === "price-desc") {
        const pA = a.isSale && a.discountPrice ? a.discountPrice : a.price;
        const pB = b.isSale && b.discountPrice ? b.discountPrice : b.price;
        return pB - pA;
      }
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === "newest") {
        if (a.isNew && !b.isNew) return -1;
        if (!a.isNew && b.isNew) return 1;
      }
      return 0;
    });

  // Cart operations
  const handleAddToCart = (product: Product, size: string) => {
    setCart(prevCart => {
      const existingIdx = prevCart.findIndex(item => item.product.id === product.id && item.selectedSize === size);
      if (existingIdx > -1) {
        const nextCart = [...prevCart];
        nextCart[existingIdx] = {
          ...nextCart[existingIdx],
          quantity: nextCart[existingIdx].quantity + 1
        };
        return nextCart;
      } else {
        return [...prevCart, { product, quantity: 1, selectedSize: size }];
      }
    });
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (productId: string, size: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveCartItem(productId, size);
      return;
    }
    setCart(prevCart => prevCart.map(item => {
      if (item.product.id === productId && item.selectedSize === size) {
        return { ...item, quantity };
      }
      return item;
    }));
  };

  const handleRemoveCartItem = (productId: string, size: string) => {
    setCart(prevCart => prevCart.filter(item => !(item.product.id === productId && item.selectedSize === size)));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleOrderCompleted = (newOrder: any, updatedProductsList: Product[]) => {
    setProducts(updatedProductsList);
    localStorage.setItem("keVICIO_admin_products", JSON.stringify(updatedProductsList));

    const savedOrders = localStorage.getItem("keVICIO_admin_orders");
    let ordersList = [];
    if (savedOrders) {
      try {
        ordersList = JSON.parse(savedOrders);
      } catch (e) {
        ordersList = [];
      }
    }
    const updatedOrdersList = [newOrder, ...ordersList];
    localStorage.setItem("keVICIO_admin_orders", JSON.stringify(updatedOrdersList));
  };

  // Favorites operations
  const handleToggleFavorites = (product: Product) => {
    setFavorites(prevFavorites => {
      const exists = prevFavorites.some(p => p.id === product.id);
      if (exists) {
        return prevFavorites.filter(p => p.id !== product.id);
      } else {
        return [...prevFavorites, product];
      }
    });
  };

  const handleRemoveFavorite = (product: Product) => {
    setFavorites(prevFavorites => prevFavorites.filter(p => p.id !== product.id));
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setNewsletterSubmitted(true);
    setEmail("");
    setTimeout(() => {
      setNewsletterSubmitted(false);
    }, 5000);
  };

  return (
    <CurrencyProvider defaultStoreCurrency={storeSettings.currency as CurrencyCode}>
      <div className="min-h-screen bg-cream text-charcoal flex flex-col relative overflow-x-hidden selection:bg-brand-pink selection:text-white">
        
        {/* Top Banner Message */}
        {storeSettings.showAnnouncement && (
          <div className="w-full bg-brand-pink text-white text-[10px] tracking-[0.2em] uppercase py-2 px-4 text-center font-sans font-semibold border-b border-brand-pink-hover">
            {storeSettings.announcement}
          </div>
        )}

        {/* Header Navigation */}
        <Header
          categories={categories}
          cart={cart}
          onOpenCart={() => setIsCartOpen(true)}
          favorites={favorites}
          onOpenFavorites={() => setIsFavoritesOpen(true)}
          onSelectCategory={(catId) => setSelectedCategory(catId)}
          currentCategory={selectedCategory}
          onOpenAuth={() => {}}
        />

        {/* Dynamic Route Pages with Suspense */}
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route
              path="/"
              element={
                <Home
                  products={products}
                  categories={categories}
                  storeSettings={storeSettings}
                  favorites={favorites}
                  onToggleFavorites={handleToggleFavorites}
                  onAddToCart={handleAddToCart}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  filterSize={filterSize}
                  setFilterSize={setFilterSize}
                  filterColor={filterColor}
                  setFilterColor={setFilterColor}
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                  filteredProducts={filteredProducts}
                  availableColors={availableColors}
                />
              }
            />
            
            {/* Alias paths */}
            <Route path="/products" element={<Navigate to="/" replace />} />
            <Route path="/collections" element={<Navigate to="/" replace />} />

            <Route
              path="/product/:id"
              element={
                <ProductDetail
                  products={products}
                  onAddToCart={handleAddToCart}
                  onAddToFavorites={handleToggleFavorites}
                  favorites={favorites}
                />
              }
            />

            <Route
              path="/cart"
              element={
                <CartPage
                  cart={cart}
                  onUpdateQuantity={handleUpdateCartQuantity}
                  onRemoveItem={handleRemoveCartItem}
                  onClearCart={handleClearCart}
                />
              }
            />

            <Route
              path="/checkout"
              element={
                <CheckoutPage
                  cart={cart}
                  products={products}
                  onClearCart={handleClearCart}
                  onOrderCompleted={handleOrderCompleted}
                />
              }
            />

            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/account" element={<AccountPage />} />
            
            <Route
              path="/wishlist"
              element={
                <WishlistPage
                  favorites={favorites}
                  onToggleFavorites={handleToggleFavorites}
                  onAddToCart={handleAddToCart}
                />
              }
            />

            <Route
              path="/search"
              element={
                <SearchPage
                  products={products}
                  favorites={favorites}
                  onToggleFavorites={handleToggleFavorites}
                  onAddToCart={handleAddToCart}
                />
              }
            />

            {/* Admin Panel Protected Subroutes */}
            <Route
              path="/admin/*"
              element={
                <div className="mx-auto max-w-[1440px] w-full px-5 md:px-16 py-12 flex-grow">
                  <ProtectedRoute allowedRoles={["Administrador", "Empleado"]} onShowAuth={() => {}}>
                    <AdminPanel
                      products={products}
                      setProducts={setProducts}
                      categories={categories}
                      setCategories={setCategories}
                      storeSettings={storeSettings}
                      setStoreSettings={setStoreSettings}
                    />
                  </ProtectedRoute>
                </div>
              }
            />

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>

        {/* Benefits section (shown globally on non-admin layout) */}
        {!location.pathname.startsWith("/admin") && (
          <section className="py-16 md:py-20 border-t border-b border-[#c4c7c7] px-5 md:px-16 bg-[#fbf9f8]">
            <div className="mx-auto max-w-[1440px]">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-6 divide-y md:divide-y-0 md:divide-x divide-[#c4c7c7]/40">
                {BENEFITS.map((b, idx) => (
                  <div
                    key={b.id}
                    className={`flex flex-col gap-2.5 text-center md:text-left ${
                      idx === 0 ? "" : "pt-8 md:pt-0 md:pl-6"
                    }`}
                  >
                    <div className="mx-auto md:mx-0 w-10 h-10 flex items-center justify-center bg-charcoal/5 rounded-full text-charcoal">
                      {idx === 0 && <Shield size={18} strokeWidth={1.5} />}
                      {idx === 1 && <RefreshCw size={18} strokeWidth={1.5} />}
                      {idx === 2 && <Lock size={18} strokeWidth={1.5} />}
                      {idx === 3 && <Percent size={18} strokeWidth={1.5} />}
                      {idx === 4 && <Sparkles size={18} strokeWidth={1.5} />}
                    </div>
                    <h4 className="font-serif text-base italic text-charcoal font-medium mt-1">
                      {b.title}
                    </h4>
                    <p className="font-sans text-xs text-muted-gray leading-relaxed font-light">
                      {b.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Newsletter signup section (shown globally on non-admin layout) */}
        {!location.pathname.startsWith("/admin") && (
          <section className="py-20 md:py-28 px-5 md:px-16 border-b border-[#c4c7c7] bg-cream text-center">
            <div className="mx-auto max-w-2xl flex flex-col items-center gap-5">
              <blockquote className="font-serif text-lg md:text-xl italic text-charcoal tracking-wide">
                "Longevidad sobre tendencias, silencio sobre ruido."
              </blockquote>
              
              <h3 className="font-sans text-xs font-bold tracking-[0.25em] text-brand-pink uppercase mt-2">
                CONVIÉRTETE EN COLECCIONISTA
              </h3>
              
              <p className="font-sans text-xs text-muted-gray leading-relaxed max-w-md font-light">
                Suscríbete a nuestra newsletter para recibir accesos prioritarios de preventa, lanzamientos de archivo exclusivos y lookbooks de temporada.
              </p>

              <form onSubmit={handleNewsletterSubmit} className="w-full flex items-center border-b border-charcoal focus-within:border-brand-pink py-2 mt-4 max-w-md transition-colors duration-300">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Su dirección de correo electrónico"
                  className="appearance-none bg-transparent border-none w-full text-charcoal mr-3 py-1 px-2 font-sans text-xs focus:outline-none placeholder:text-muted-gray/70"
                />
                <button
                  type="submit"
                  disabled={newsletterSubmitted}
                  className="flex-shrink-0 text-charcoal hover:text-brand-pink transition-colors cursor-pointer"
                  aria-label="Submit"
                >
                  {newsletterSubmitted ? <span className="text-[#0f8a5f] font-semibold">✓</span> : <span className="font-sans font-bold">→</span>}
                </button>
              </form>

              {newsletterSubmitted && (
                <div className="text-xs font-sans text-[#0f8a5f] bg-[#0f8a5f]/10 px-4 py-2 border border-[#0f8a5f]/20 animate-fade-in rounded-md">
                  ¡Suscrito con éxito! Pronto recibirás nuestra correspondencia exclusiva de archivo.
                </div>
              )}
            </div>
          </section>
        )}

        {/* Footer Section */}
        <footer className="bg-cream pt-16 pb-12 px-5 md:px-16 border-t border-[#c4c7c7]/20">
          <div className="mx-auto max-w-[1440px]">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-10 md:gap-6 mb-16">
              <div className="col-span-2 flex flex-col items-start gap-4">
                <BrandLogo size="lg" align="left" />
                <p className="font-sans text-xs text-muted-gray max-w-xs leading-relaxed font-light">
                  Plataforma de curaduría de indumentaria de archivo y sastrería atemporal. Longevidad sobre tendencias, desde 1994.
                </p>
                <div className="flex gap-4 mt-2">
                  {["Instagram", "Pinterest", "WhatsApp", "Vimeo"].map((social) => (
                    <a
                      key={social}
                      href="#"
                      className="font-sans text-[11px] tracking-wider text-muted-gray hover:text-charcoal uppercase"
                    >
                      {social}
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3.5">
                <span className="font-sans text-[10px] font-bold tracking-widest text-charcoal uppercase">
                  Colección
                </span>
                <div className="flex flex-col gap-2">
                  {[
                    { label: "Todas las Colecciones", id: "All" },
                    { label: "Chaquetas de Lana", id: "Abrigos" },
                    { label: "Denim Selvedge", id: "Jeans" },
                    { label: "Punto de Cachemira", id: "Sweaters" },
                    { label: "Camisetas Pesadas", id: "Remeras" }
                  ].map((link) => (
                    <button
                      key={link.id}
                      onClick={() => {
                        setSelectedCategory(link.id);
                        navigate("/");
                      }}
                      className="text-left font-sans text-xs text-muted-gray hover:text-charcoal transition-colors cursor-pointer"
                    >
                      {link.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3.5">
                <span className="font-sans text-[10px] font-bold tracking-widest text-charcoal uppercase">
                  Ayuda & Soporte
                </span>
                <div className="flex flex-col gap-2">
                  {["Guía de Tallas", "Cuidado de Prendas", "Envíos y Entregas", "Cambios y Devoluciones", "Preguntas Frecuentes"].map((link) => (
                    <a
                      key={link}
                      href="#"
                      className="font-sans text-xs text-muted-gray hover:text-charcoal transition-colors"
                    >
                      {link}
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3.5">
                <span className="font-sans text-[10px] font-bold tracking-widest text-charcoal uppercase">
                  Políticas
                </span>
                <div className="flex flex-col gap-2">
                  {["Condiciones de Compra", "Aviso de Privacidad", "Política de Cookies", "Sostenibilidad Circular", "Mapa del Sitio"].map((link) => (
                    <a
                      key={link}
                      href="#"
                      className="font-sans text-xs text-muted-gray hover:text-charcoal transition-colors"
                    >
                      {link}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-[#c4c7c7] pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
              <p className="font-sans text-[10px] text-muted-gray tracking-widest uppercase">
                © {new Date().getFullYear()} KeVICIO.store. Todos los derechos reservados • Desarrollado por AI Studio
              </p>
              <div className="flex gap-4 font-mono text-[9px] text-muted-gray">
                <span>IP PROTEGIDA</span>
                <span>100% ALGODÓN ORGÁNICO</span>
                <span>LANAS CERTIFICADAS</span>
              </div>
            </div>
          </div>
        </footer>

        {/* Floating Action Button: Scroll to Top */}
        {showScrollTop && (
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="fixed bottom-6 right-6 z-40 bg-charcoal text-cream p-3 rounded-full border border-cream/20 shadow-lg hover:bg-muted-gray transition-colors cursor-pointer animate-fade-in"
            aria-label="Ir al inicio"
          >
            <ArrowUp size={16} />
          </button>
        )}

        {/* DRAWER: Cart sidebar (kept globally for quick bag access) */}
        {isCartOpen && (
          <CartDrawer
            cart={cart}
            onClose={() => setIsCartOpen(false)}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveCartItem}
            onClearCart={handleClearCart}
            onStartCheckout={() => {
              setIsCartOpen(false);
              navigate("/checkout");
            }}
          />
        )}

        {/* DRAWER: Favorites sidebar (kept globally for quick favorites access) */}
        {isFavoritesOpen && (
          <FavoritesDrawer
            favorites={favorites}
            onClose={() => setIsFavoritesOpen(false)}
            onRemoveFavorite={handleRemoveFavorite}
            onAddToCart={handleAddToCart}
          />
        )}
      </div>
    </CurrencyProvider>
  );
}
