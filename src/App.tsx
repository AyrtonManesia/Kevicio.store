import React, { useState, useEffect, useRef } from "react";
import { ArrowRight, Sparkles, Heart, Shield, RefreshCw, Lock, Percent, ArrowUp, Send, Check, Search, X, ChevronLeft, ChevronRight } from "lucide-react";
import { Product, CartItem, Category } from "./types";
import { PRODUCTS, CATEGORIES, BENEFITS, enrichProduct } from "./data";
import Header from "./components/Header";
import ProductCard from "./components/ProductCard";
import QuickViewModal from "./components/QuickViewModal";
import CartDrawer from "./components/CartDrawer";
import CheckoutModal from "./components/CheckoutModal";
import FavoritesDrawer from "./components/FavoritesDrawer";
import AIDesignLab from "./components/AIDesignLab";
import AuthModal from "./components/AuthModal";
import AdminPanel from "./components/AdminPanel";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import BrandLogo from "./components/BrandLogo";
import { CurrencyProvider } from "./context/CurrencyContext";
import { CurrencyCode } from "./lib/currency";

export default function App() {
  const { user, profile } = useAuth();
  const [currentView, setCurrentView] = useState<"shop" | "admin">("shop");
  const [isAuthOpen, setIsAuthOpen] = useState(false);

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
      // Configuración de secciones del Homepage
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

  const categoriesScrollRef = useRef<HTMLDivElement>(null);
  const scrollCategories = (direction: "left" | "right") => {
    if (categoriesScrollRef.current) {
      const { scrollLeft, clientWidth } = categoriesScrollRef.current;
      const scrollAmount = clientWidth * 0.75;
      categoriesScrollRef.current.scrollTo({
        left: direction === "left" ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: "smooth"
      });
    }
  };

  // Auto fallback to shop if user logs out while in admin panel
  useEffect(() => {
    if (!user && currentView === "admin") {
      setCurrentView("shop");
    }
  }, [user, currentView]);

  // Global App States
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  
  // Dialog States
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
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

  // Dynamically extract all unique colors from products for filter dropdown
  const availableColors = Array.from(
    new Set(
      products.flatMap((p) => p.colors || [])
    )
  ).sort();

  // Filtered and sorted products list based on category, search, size, color and sort constraints
  const filteredProducts = products
    .filter((p) => {
      // General Store Visibility
      if (p.visibleInStore === false) return false;

      // Category Filter
      if (selectedCategory !== "All") {
        if (p.showInCollections === false) return false;
        const matchesCategory = p.category.toLowerCase() === selectedCategory.toLowerCase() || p.category === selectedCategory;
        if (!matchesCategory) return false;
      }

      // Search Query Filter (Matches Name, Description, Category, SEO metadata, Colors)
      if (searchQuery.trim() !== "") {
        if (p.visibleInSearch === false) return false;
        const query = searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(query);
        const matchesDesc = p.description.toLowerCase().includes(query);
        const matchesCat = p.category.toLowerCase().includes(query);
        const matchesSEO = p.seo?.metaTitle?.toLowerCase().includes(query) || p.seo?.metaDescription?.toLowerCase().includes(query) || p.seo?.slug?.toLowerCase().includes(query);
        const matchesColors = p.colors?.some(c => c.toLowerCase().includes(query));
        if (!matchesName && !matchesDesc && !matchesCat && !matchesSEO && !matchesColors) return false;
      }

      // Size Filter
      if (filterSize !== "All") {
        const hasSize = p.sizes?.includes(filterSize);
        if (!hasSize) return false;
      }

      // Color Filter
      if (filterColor !== "All") {
        const hasColor = p.colors?.some(c => c.toLowerCase() === filterColor.toLowerCase());
        if (!hasColor) return false;
      }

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
      return 0; // Default order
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
    // Open Cart drawer for immediate feedback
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

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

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

  // Scroll handler helper
  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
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
        onSelectCategory={(catId) => {
          setSelectedCategory(catId);
          scrollToId("products-grid");
        }}
        currentCategory={selectedCategory}
        onOpenAuth={() => setIsAuthOpen(true)}
        onNavigateTo={(view) => setCurrentView(view)}
        currentView={currentView}
      />

      {currentView === "admin" ? (
        <div className="mx-auto max-w-[1440px] w-full px-5 md:px-16 py-12 flex-grow">
          <ProtectedRoute allowedRoles={["Administrador", "Empleado"]} onShowAuth={() => setIsAuthOpen(true)}>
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
      ) : (
        <>
          {/* DYNAMIC HOMEPAGE SECTIONS */}
          {(storeSettings.homepageSectionOrder || ["hero", "featured", "categories", "bento_editorial", "new_arrivals", "seasonal", "best_sellers", "promotions", "recommended", "clearance"]).map((sectionId: string) => {
            const sectionConfig = storeSettings.homepageSections?.[sectionId] || { visible: true, name: "" };
            if (sectionConfig.visible === false) return null;

            switch (sectionId) {
              case "hero":
                return (
                  <section key="hero" className="relative w-full overflow-hidden border-b border-[#c4c7c7]">
                    <div className="relative min-h-[70vh] md:min-h-[85vh] flex flex-col justify-end bg-black text-cream">
                      <img
                        src={storeSettings.heroImage || "https://lh3.googleusercontent.com/aida-public/AB6AXuA53cKPA-g7JQC0sY5dDmF9w2TmUFFYaVUnXFOuFZvUdR_4zK2bKopmnxmx2mzKONBBFmag4E_8n5AiMgfh7i04icEupic7YXUw3WI_vpgFcj3wPFlS1unCJNhUCgexblipCYj0sSyqiNfOxJY6UoGA9yHx7gOXgak5Os4L8IjrJovKD42CgnQ7f1bZTjk0-qWo3Et6_MYUdG-JIByMyE_YzzSKVng59Fy1RTGsjt9RxSgzI4D-FXYe87NumHRszUh1DZYavtK27VTD"}
                        alt="El Estudio de Archivo - KeVICIO"
                        referrerPolicy="no-referrer"
                        fetchPriority="high"
                        decoding="async"
                        width="1440"
                        height="850"
                        className="absolute inset-0 w-full h-full object-cover opacity-85 hover:scale-101 transition-transform duration-[10s] ease-out pointer-events-none"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10 pointer-events-none" />
                      <div className="relative mx-auto max-w-[1440px] w-full px-5 pb-12 md:pb-20 md:px-16 flex flex-col gap-4 md:gap-6 z-10">
                        <div className="flex items-center gap-2.5">
                          <span className="w-2 h-2 rounded-full bg-brand-pink animate-pulse" />
                          <span className="font-sans text-[11px] md:text-xs tracking-[0.3em] font-bold text-brand-pink uppercase">
                            {storeSettings.heroSubtitle || "EL ESTUDIO DE ARCHIVO / VOL. III"}
                          </span>
                        </div>
                        <h1 className="font-serif text-4xl md:text-7xl font-normal tracking-tight italic max-w-4xl text-cream leading-tight">
                          {storeSettings.heroTitle || "Una exploración de la permanencia."}
                        </h1>
                        <p className="font-sans text-xs md:text-sm text-cream/80 max-w-md md:max-w-xl font-light tracking-wide leading-relaxed">
                          {storeSettings.heroDescription || "Siluetas refinadas y textiles de herencia. Diseñado para resistir tendencias efímeras, centrándose en el silencio sobre el ruido."}
                        </p>
                        <div className="flex flex-wrap gap-4 mt-4">
                          <button
                            onClick={() => scrollToId("products-grid")}
                            className="bg-white text-charcoal hover:bg-brand-pink hover:text-white border border-transparent hover:border-brand-pink font-sans text-xs font-semibold tracking-widest uppercase py-4 px-8 transition-all duration-300 cursor-pointer shadow-lg rounded-[18px]"
                          >
                            Comprar Colección
                          </button>
                          <button
                            onClick={() => scrollToId("categories-section")}
                            className="bg-transparent text-cream hover:bg-brand-pink-light/10 hover:text-brand-pink hover:border-brand-pink border border-cream/50 font-sans text-xs font-semibold tracking-widest uppercase py-4 px-8 transition-all duration-300 cursor-pointer rounded-[18px]"
                          >
                            Ver Categorías
                          </button>
                        </div>
                      </div>
                    </div>
                  </section>
                );

              case "featured": {
                let featuredList = products.filter(p => p.homepagePosition === "Featured Products" && p.visibleOnHomepage !== false && p.visibleInStore !== false);
                if (featuredList.length === 0 && storeSettings.featuredProductIds) {
                  featuredList = storeSettings.featuredProductIds
                    .map((id: string) => products.find((p) => p.id === id))
                    .filter((p: any): p is Product => !!p);
                }
                featuredList.sort((a, b) => (a.displayPriority || 10) - (b.displayPriority || 10));

                if (featuredList.length === 0) return null;

                return (
                  <section key="featured" className="py-16 md:py-24 border-b border-[#c4c7c7] px-5 md:px-16 bg-[#FFF7FA] scroll-mt-24" id="featured-products-section">
                    <div className="mx-auto max-w-[1440px]">
                      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                        <div>
                          <span className="font-sans text-[10px] tracking-[0.25em] font-bold text-brand-pink uppercase block mb-1">
                            Selección Exclusiva de Portada
                          </span>
                          <h2 className="font-serif text-3xl md:text-4xl text-charcoal italic tracking-wide">
                            {sectionConfig.name || "Prendas Destacadas"}
                          </h2>
                        </div>
                        <p className="font-sans text-xs text-muted-gray max-w-xs md:text-right">
                          Nuestras siluetas más icónicas y codiciadas, seleccionadas minuciosamente por nuestro atelier.
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
                        {featuredList.map((product) => (
                          <ProductCard
                            key={`feat-${product.id}`}
                            product={product}
                            onQuickView={(p) => setQuickViewProduct(p)}
                            onAddToFavorites={(p) => handleToggleFavorites(p)}
                            isFavorite={favorites.some(f => f.id === product.id)}
                            onAddToCart={(p, size) => handleAddToCart(p, size)}
                          />
                        ))}
                      </div>
                    </div>
                  </section>
                );
              }

              case "categories":
                return (
                  <section key="categories" className="py-16 md:py-24 border-b border-[#c4c7c7] px-5 md:px-16 bg-cream" id="categories-section">
                    <div className="mx-auto max-w-[1440px]">
                      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                        <div>
                          <span className="font-sans text-[10px] tracking-[0.25em] font-semibold text-muted-gray uppercase block mb-1">
                            La Taxonomía del Armario
                          </span>
                          <div className="flex items-center gap-4">
                            <h2 className="font-serif text-3xl md:text-4xl text-charcoal italic tracking-wide">
                              Categorías de Archivo
                            </h2>
                            <div className="hidden sm:flex gap-1.5 ml-2">
                              <button
                                onClick={() => scrollCategories("left")}
                                className="p-1.5 border border-[#c4c7c7] rounded-full hover:bg-brand-pink hover:text-white hover:border-brand-pink transition-all text-charcoal bg-white cursor-pointer shadow-sm"
                                aria-label="Anterior colección"
                              >
                                <ChevronLeft size={14} />
                              </button>
                              <button
                                onClick={() => scrollCategories("right")}
                                className="p-1.5 border border-[#c4c7c7] rounded-full hover:bg-brand-pink hover:text-white hover:border-brand-pink transition-all text-charcoal bg-white cursor-pointer shadow-sm"
                                aria-label="Siguiente colección"
                              >
                                <ChevronRight size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                        <p className="font-sans text-xs text-muted-gray max-w-xs md:text-right">
                          Prendas estructuradas seleccionadas individualmente para componer un uniforme cotidiano impecable.
                        </p>
                      </div>

                      <div 
                        ref={categoriesScrollRef}
                        className="flex gap-4 md:gap-6 overflow-x-auto pb-4 category-scroll snap-x scroll-smooth scrollbar-none"
                      >
                        {categories.map((cat) => (
                          <div
                            key={cat.id}
                            onClick={() => {
                              setSelectedCategory(cat.id);
                              scrollToId("products-grid");
                            }}
                            className="snap-start min-w-[240px] md:min-w-[310px] flex-1 flex flex-col gap-3 group cursor-pointer"
                          >
                            <div className="aspect-[3/4] w-full overflow-hidden bg-[#f5f3f3] relative border border-[#c4c7c7]/30 rounded-[18px]">
                              <img
                                src={cat.image}
                                alt={cat.name}
                                referrerPolicy="no-referrer"
                                loading="lazy"
                                decoding="async"
                                width="310"
                                height="413"
                                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-104"
                              />
                              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors duration-300" />
                            </div>
                            <div className="flex justify-between items-baseline pr-1">
                              <h3 className="font-serif text-lg text-charcoal group-hover:underline italic">
                                {cat.name}
                              </h3>
                              <ArrowRight size={14} className="text-muted-gray group-hover:translate-x-1 transition-transform" />
                            </div>
                            <p className="font-sans text-[11px] text-muted-gray leading-normal pr-4">
                              {cat.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </section>
                );

              case "bento_editorial":
                return (
                  <section key="bento_editorial" className="bg-cream border-b border-[#c4c7c7] py-16 md:py-24 px-5 md:px-16">
                    <div className="mx-auto max-w-[1440px]">
                      <div className="grid md:grid-cols-12 gap-10 md:gap-16 items-center mb-16 md:mb-28">
                        <div className="md:col-span-7 aspect-[16/10] overflow-hidden bg-white relative border border-[#c4c7c7]/50 rounded-[18px]">
                          <img
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAW1ar8ehVWxwkxARsxJ6RCaF9a2qLH74IFVZLeft7jB_RzlXNGHhUz5LNmIvawVcT8GRjwZ0BBHxjbiVkX_phM1uwpYzizcwphCnTWiTfUYGfw8RF9W9XBT98o6rH7q6qJa5w7VS2Gg5buW_jilvW15lS1Z2JmObu0OI-viVKRORtZZisVbwGFs3PBcVx6Trdl9Ke3AcOBJxe2q2Kq__qMIk1xCNO_bzwOKeZsYmplytwiY1mj7IfVbV8uPcuV6ILoXxpmf_BwFtYO"
                            alt="Alma Vintage, Espíritu Moderno"
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                            width="800"
                            height="500"
                            className="w-full h-full object-cover hover:scale-102 transition-transform duration-700 rounded-[18px]"
                          />
                        </div>
                        <div className="md:col-span-5 flex flex-col gap-4 md:gap-6 pr-4">
                          <span className="font-sans text-[10px] tracking-[0.25em] font-bold text-brand-pink uppercase">
                            Nuestra Identidad Circular
                          </span>
                          <h2 className="font-serif text-3xl md:text-4xl text-charcoal italic tracking-wide leading-tight">
                            Alma Vintage, <br />Espíritu Moderno.
                          </h2>
                          <div className="h-[1px] bg-brand-pink-light/30 w-16" />
                          <p className="font-sans text-xs md:text-sm text-muted-gray leading-relaxed font-light">
                            En KeVICIO redefinimos la relación con el armario. Cada pieza seleccionada cuenta una historia de diseño robusto, confección honesta y durabilidad infinita. Apostamos por la moda circular como el único futuro posible para el estilo consciente.
                          </p>
                          <button
                            onClick={() => scrollToId("products-grid")}
                            className="self-start bg-charcoal text-cream hover:bg-brand-pink hover:text-white border border-transparent font-sans text-[10px] font-bold tracking-widest uppercase py-3.5 px-8 transition-colors cursor-pointer rounded-[14px]"
                          >
                            Explorar el Catálogo
                          </button>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-12 gap-10 md:gap-16 items-center">
                        <div className="md:col-span-5 flex flex-col gap-4 md:gap-6 md:order-last pl-4">
                          <span className="font-sans text-[10px] tracking-[0.25em] font-bold text-brand-pink uppercase">
                            Curaduría del Atelier
                          </span>
                          <h2 className="font-serif text-3xl md:text-4xl text-charcoal italic tracking-wide leading-tight">
                            Denim de Archivo Rígido
                          </h2>
                          <div className="h-[1px] bg-brand-pink-light/30 w-16" />
                          <p className="font-sans text-xs md:text-sm text-muted-gray leading-relaxed font-light">
                            La mezclilla auténtica no se desgasta, acumula carácter. Nuestra curaduría incluye denim japonés selvedge y siluetas vintage pre-lavadas que rinden homenaje a la indumentaria de trabajo clásica con un corte impecable para el presente.
                          </p>
                          <div className="flex gap-4 mt-2">
                            <button
                              onClick={() => {
                                setSelectedCategory("Jeans");
                                scrollToId("products-grid");
                              }}
                              className="bg-charcoal text-cream hover:bg-brand-pink hover:text-white border border-transparent font-sans text-[10px] font-bold tracking-widest uppercase py-3.5 px-6 transition-colors cursor-pointer rounded-[14px]"
                            >
                              Comprar Selección Denim
                            </button>
                          </div>
                        </div>
                        <div className="md:col-span-7 aspect-[4/3] overflow-hidden bg-white border border-[#c4c7c7]/30 rounded-[18px]">
                          <img
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuB-0oywEh5_LouK-KQk2yykOkXotj-3eOsLSlbPLVSHgsQQwQZcKY6i45jciMKnfM_ddLq5YqL_KrdouLEU7NWmzdUBcI60UoyNTNxkP7bnNs9h62gEya3yrFY7TcCGzO2NdXx4YDV01ALZqgV2jUkBaRTEc5-GjTAqj9SDH4z9FPQt8-t4w655Yz4OhmSbirE8XbqJHB-tW5GhMhi8nB6YkNt5nZVVCr-hBamBbnXgbmrP73nK-2uIHCYSyrf8Glzebsj39iZFHGaH"
                            alt="Denim de Archivo Rígido"
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                            width="800"
                            height="600"
                            className="w-full h-full object-cover filter contrast-105 saturate-90 hover:scale-102 transition-transform duration-500 rounded-[18px]"
                          />
                        </div>
                      </div>
                    </div>
                  </section>
                );

              case "new_arrivals":
              case "seasonal":
              case "best_sellers":
              case "promotions":
              case "recommended":
              case "clearance": {
                const positionMap: Record<string, string> = {
                  new_arrivals: "New Arrivals",
                  seasonal: "Seasonal Collection",
                  best_sellers: "Best Sellers",
                  promotions: "Promotions",
                  recommended: "Recommended Products",
                  clearance: "Clearance"
                };

                const dbPosition = positionMap[sectionId];
                const sectionProducts = products
                  .filter(p => p.homepagePosition === dbPosition && p.visibleOnHomepage !== false && p.visibleInStore !== false)
                  .sort((a, b) => (a.displayPriority || 10) - (b.displayPriority || 10));

                if (sectionProducts.length === 0) return null;

                const bgClass = sectionId === "promotions" || sectionId === "clearance" ? "bg-[#FFF7FA]" : "bg-cream";

                return (
                  <section key={sectionId} className={`py-16 md:py-24 border-b border-[#c4c7c7] px-5 md:px-16 ${bgClass}`}>
                    <div className="mx-auto max-w-[1440px]">
                      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                        <div>
                          <span className="font-sans text-[10px] tracking-[0.25em] font-bold text-brand-pink uppercase block mb-1">
                            {sectionConfig.name || dbPosition}
                          </span>
                          <h2 className="font-serif text-3xl md:text-4xl text-charcoal italic tracking-wide">
                            {sectionConfig.name}
                          </h2>
                        </div>
                        <p className="font-sans text-xs text-muted-gray max-w-xs md:text-right">
                          Colección especial posicionada dinámicamente según la prioridad del atelier.
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
                        {sectionProducts.map((product) => (
                          <ProductCard
                            key={`${sectionId}-${product.id}`}
                            product={product}
                            onQuickView={(p) => setQuickViewProduct(p)}
                            onAddToFavorites={(p) => handleToggleFavorites(p)}
                            isFavorite={favorites.some(f => f.id === product.id)}
                            onAddToCart={(p, size) => handleAddToCart(p, size)}
                          />
                        ))}
                      </div>
                    </div>
                  </section>
                );
              }

              default:
                return null;
            }
          })}

      {/* Featured Products Showcase Section */}
      <section className="py-16 md:py-24 border-b border-[#c4c7c7] px-5 md:px-16" id="products-grid">
        <div className="mx-auto max-w-[1440px]">
          {/* Header titles */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-sans text-[10px] tracking-[0.25em] font-semibold text-muted-gray uppercase block mb-1">
                La Colección de Archivo
              </span>
              <h2 className="font-serif text-3xl md:text-4xl text-charcoal italic tracking-wide">
                Siluetas Curadas de Edición Limitada
              </h2>
            </div>
            
            {/* Category selection tabs inline */}
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Todas", id: "All" },
                { label: "Chaquetas", id: "Abrigos" },
                { label: "Denim", id: "Jeans" },
                { label: "Punto", id: "Sweaters" },
                { label: "Camisas", id: "Camisas" },
                { label: "Camisetas", id: "Remeras" }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`px-4 py-2 border font-sans text-xs transition-all duration-300 cursor-pointer ${
                    selectedCategory === tab.id
                      ? "bg-charcoal text-cream border-charcoal"
                      : "border-[#c4c7c7] text-muted-gray hover:text-charcoal hover:border-charcoal"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Advanced Search & Filtering Bar */}
          <div className="border border-[#c4c7c7] bg-[#fbf9f8] p-4 mb-8 flex flex-col lg:flex-row gap-4 items-center justify-between text-xs text-charcoal">
            {/* Search Input */}
            <div className="relative w-full lg:max-w-md">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-gray pointer-events-none">
                <Search size={14} />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por prenda, material, color, metadato o categoría..."
                className="w-full bg-white border border-[#c4c7c7] py-2.5 pl-9 pr-4 focus:outline-none focus:border-charcoal rounded-xs text-[11px] placeholder:text-muted-gray/70 text-charcoal"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-gray hover:text-charcoal cursor-pointer"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {/* Dropdown Filters and Sorters */}
            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              
              {/* Size Filter */}
              <div className="flex items-center gap-1.5 shrink-0 flex-1 sm:flex-initial">
                <span className="text-[10px] uppercase font-semibold text-muted-gray tracking-wider hidden sm:inline">Talle:</span>
                <select
                  value={filterSize}
                  onChange={(e) => setFilterSize(e.target.value)}
                  className="bg-white border border-[#c4c7c7] py-2 px-3 focus:outline-none focus:border-charcoal rounded-xs text-[11px] text-charcoal cursor-pointer w-full sm:w-auto min-w-[70px]"
                >
                  <option value="All">Todos</option>
                  {["XS", "S", "M", "L", "XL", "XXL", "Única"].map((sz) => (
                    <option key={sz} value={sz}>{sz}</option>
                  ))}
                </select>
              </div>

              {/* Color Filter */}
              <div className="flex items-center gap-1.5 shrink-0 flex-1 sm:flex-initial">
                <span className="text-[10px] uppercase font-semibold text-muted-gray tracking-wider hidden sm:inline">Color:</span>
                <select
                  value={filterColor}
                  onChange={(e) => setFilterColor(e.target.value)}
                  className="bg-white border border-[#c4c7c7] py-2 px-3 focus:outline-none focus:border-charcoal rounded-xs text-[11px] text-charcoal cursor-pointer w-full sm:w-auto min-w-[80px]"
                >
                  <option value="All">Todos</option>
                  {availableColors.map((col) => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>

              {/* Sort Dropdown */}
              <div className="flex items-center gap-1.5 shrink-0 flex-1 sm:flex-initial">
                <span className="text-[10px] uppercase font-semibold text-muted-gray tracking-wider hidden sm:inline">Ordenar:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-white border border-[#c4c7c7] py-2 px-3 focus:outline-none focus:border-charcoal rounded-xs text-[11px] text-charcoal cursor-pointer w-full sm:w-auto min-w-[120px]"
                >
                  <option value="default">Recomendados</option>
                  <option value="price-asc">Precio: Menor a Mayor</option>
                  <option value="price-desc">Precio: Mayor a Menor</option>
                  <option value="name">Alfabético: A - Z</option>
                  <option value="newest">Últimas Novedades</option>
                </select>
              </div>

              {/* Reset active filters button */}
              {(searchQuery || filterSize !== "All" || filterColor !== "All" || sortBy !== "default" || selectedCategory !== "All") && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setFilterSize("All");
                    setFilterColor("All");
                    setSortBy("default");
                    setSelectedCategory("All");
                  }}
                  className="text-red-600 hover:text-red-800 font-semibold uppercase tracking-wider text-[10px] underline ml-1 cursor-pointer shrink-0"
                >
                  Limpiar Filtros
                </button>
              )}
            </div>
          </div>

          {/* Grid of Products */}
          {filteredProducts.length === 0 ? (
            <div className="py-20 text-center border border-dashed border-[#c4c7c7]">
              <p className="font-serif text-base italic text-muted-gray">No se han encontrado prendas en esta selección.</p>
              <button
                onClick={() => setSelectedCategory("All")}
                className="mt-4 bg-charcoal text-cream font-sans text-xs tracking-wider uppercase px-5 py-2.5"
              >
                Ver Todas
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={(p) => setQuickViewProduct(p)}
                  onAddToFavorites={(p) => handleToggleFavorites(p)}
                  isFavorite={favorites.some(f => f.id === product.id)}
                  onAddToCart={(p, size) => handleAddToCart(p, size)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* AI DESIGN LAB SECTION */}
      <AIDesignLab />

      {/* Promotions Banner / Seasonal Focus block */}
      <section className="relative bg-charcoal text-cream py-20 px-5 md:px-16 overflow-hidden border-b border-[#c4c7c7]">
        <div className="absolute inset-0 bg-[#1b1c1c]/90" />
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-20 pointer-events-none hidden md:block">
          <div className="h-full w-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/20 via-transparent to-transparent" />
        </div>
        
        <div className="relative mx-auto max-w-[1440px] flex flex-col md:flex-row items-center justify-between gap-8 z-10">
          <div className="flex flex-col gap-3 max-w-xl">
            <span className="font-sans text-[10px] tracking-[0.3em] text-cream/60 uppercase font-semibold">
              OFERTAS EXCLUSIVAS DE TEMPORADA
            </span>
            <h3 className="font-serif text-3xl md:text-5xl italic tracking-wide leading-tight">
              Lanzamiento Invernal de Archivo
            </h3>
            <p className="font-sans text-xs text-cream/75 leading-relaxed font-light">
              Descuentos exclusivos de hasta <strong className="text-[#e27373]">40% OFF</strong> en chaquetas de lana pesada seleccionadas y sweaters de cachemira para complementar tus siluetas este invierno.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0 w-full sm:w-auto">
            <button
              onClick={() => {
                setSelectedCategory("Abrigos");
                scrollToId("products-grid");
              }}
              className="bg-cream text-charcoal hover:bg-cream/90 font-sans text-xs font-semibold tracking-widest uppercase h-13 px-8 transition-colors cursor-pointer shadow-lg w-full sm:w-auto"
            >
              Comprar Rebajas
            </button>
            <button
              onClick={() => scrollToId("ai-lab")}
              className="bg-transparent text-cream border border-cream/30 hover:border-cream/80 font-sans text-xs font-semibold tracking-widest uppercase h-13 px-8 transition-colors cursor-pointer w-full sm:w-auto flex items-center justify-center gap-2"
            >
              <Sparkles size={13} className="text-cream" />
              Experimentar Lab IA
            </button>
          </div>
        </div>
      </section>

      {/* Benefits section */}
      <section className="py-16 md:py-20 border-b border-[#c4c7c7] px-5 md:px-16 bg-[#fbf9f8]">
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

      {/* Newsletter signup section */}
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
              {newsletterSubmitted ? <Check size={16} className="text-[#0f8a5f]" /> : <Send size={16} />}
            </button>
          </form>

          {newsletterSubmitted && (
            <div className="text-xs font-sans text-[#0f8a5f] bg-[#0f8a5f]/10 px-4 py-2 border border-[#0f8a5f]/20 animate-fade-in">
              ¡Suscrito con éxito! Pronto recibirás nuestra correspondencia exclusiva de archivo.
            </div>
          )}
        </div>
      </section>
        </>
      )}

      {/* Footer Section */}
      <footer className="bg-cream pt-16 pb-12 px-5 md:px-16">
        <div className="mx-auto max-w-[1440px]">
          {/* Main Footer Layout columns */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-10 md:gap-6 mb-16">
            {/* Column 1: Brand Info */}
            <div className="col-span-2 flex flex-col items-start gap-4">
              <a 
                href="#" 
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                <BrandLogo size="lg" align="left" />
              </a>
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

            {/* Column 2: Categories sitemap */}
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
                      scrollToId("products-grid");
                    }}
                    className="text-left font-sans text-xs text-muted-gray hover:text-charcoal transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Column 3: Help / Customer care */}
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

            {/* Column 4: Company Policies */}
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

          {/* Bottom Row Credits & Copyright */}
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

      {/* MODAL: Quick View overlay */}
      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={(p, size) => handleAddToCart(p, size)}
          onAddToFavorites={(p) => handleToggleFavorites(p)}
          isFavorite={favorites.some(f => f.id === quickViewProduct.id)}
        />
      )}

       {/* DRAWER: Cart / Bag sidebar */}
      {isCartOpen && (
        <CartDrawer
          cart={cart}
          onClose={() => setIsCartOpen(false)}
          onUpdateQuantity={handleUpdateCartQuantity}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={handleClearCart}
          onStartCheckout={() => setIsCheckoutOpen(true)}
        />
      )}

      {/* DRAWER: Favorites sidebar */}
      {isFavoritesOpen && (
        <FavoritesDrawer
          favorites={favorites}
          onClose={() => setIsFavoritesOpen(false)}
          onRemoveFavorite={handleRemoveFavorite}
          onAddToCart={(p, size) => handleAddToCart(p, size)}
        />
      )}

      {/* MODAL: Auth overlay */}
      {isAuthOpen && (
        <AuthModal
          onClose={() => setIsAuthOpen(false)}
        />
      )}

      {/* MODAL: Checkout overlay */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        products={products}
        onClearCart={handleClearCart}
        onOrderCompleted={handleOrderCompleted}
      />
    </div>
    </CurrencyProvider>
  );
}
