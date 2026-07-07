import React, { useRef, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { ArrowRight, Sparkles, Heart, Search, X, ChevronLeft, ChevronRight, ArrowUp } from "lucide-react";
import { Product, Category } from "../types";
import ProductCard from "../components/ProductCard";
import AIDesignLab from "../components/AIDesignLab";

interface HomeProps {
  products: Product[];
  categories: Category[];
  storeSettings: any;
  favorites: Product[];
  onToggleFavorites: (product: Product) => void;
  onAddToCart: (product: Product, size: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filterSize: string;
  setFilterSize: (size: string) => void;
  filterColor: string;
  setFilterColor: (color: string) => void;
  sortBy: string;
  setSortBy: (sort: string) => void;
  filteredProducts: Product[];
  availableColors: string[];
}

export default function Home({
  products,
  categories,
  storeSettings,
  favorites,
  onToggleFavorites,
  onAddToCart,
  selectedCategory,
  setSelectedCategory,
  searchQuery,
  setSearchQuery,
  filterSize,
  setFilterSize,
  filterColor,
  setFilterColor,
  sortBy,
  setSortBy,
  filteredProducts,
  availableColors
}: HomeProps) {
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

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <Helmet>
        <title>{storeSettings.storeName || "KeVICIO.store — Archivo, Moda & Laboratorio de Diseño IA"}</title>
        <meta name="description" content="KeVICIO.store - Tienda premium de ropa de archivo y diseño minimalista, combinando la elegancia editorial con un laboratorio creativo de IA." />
      </Helmet>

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
                    <p className="font-sans text-xs md:text-sm text-cream/80 max-w-md md:max-w-xl font-light tracking-wide leading-relaxed font-sans">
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
                    <p className="font-sans text-xs text-muted-gray max-w-xs md:text-right font-light">
                      Nuestras siluetas más icónicas y codiciadas, seleccionadas minuciosamente por nuestro atelier.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
                    {featuredList.map((product) => (
                      <ProductCard
                        key={`feat-${product.id}`}
                        product={product}
                        onQuickView={() => {}}
                        onAddToFavorites={onToggleFavorites}
                        isFavorite={favorites.some(f => f.id === product.id)}
                        onAddToCart={onAddToCart}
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
                    <p className="font-sans text-xs text-muted-gray max-w-xs md:text-right font-light">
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
                        <p className="font-sans text-[11px] text-muted-gray leading-normal pr-4 font-light">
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
                    <p className="font-sans text-xs text-muted-gray max-w-xs md:text-right font-light">
                      Colección especial posicionada dinámicamente según la prioridad del atelier.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
                    {sectionProducts.map((product) => (
                      <ProductCard
                        key={`${sectionId}-${product.id}`}
                        product={product}
                        onQuickView={() => {}}
                        onAddToFavorites={onToggleFavorites}
                        isFavorite={favorites.some(f => f.id === product.id)}
                        onAddToCart={onAddToCart}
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

      {/* Main product catalog grid */}
      <section className="py-16 md:py-24 border-b border-[#c4c7c7] px-5 md:px-16 scroll-mt-20" id="products-grid">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-sans text-[10px] tracking-[0.25em] font-semibold text-muted-gray uppercase block mb-1">
                La Colección de Archivo
              </span>
              <h2 className="font-serif text-3xl md:text-4xl text-charcoal italic tracking-wide">
                Siluetas Curadas de Edición Limitada
              </h2>
            </div>
            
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

          <div className="border border-[#c4c7c7] bg-[#fbf9f8] p-4 mb-8 flex flex-col lg:flex-row gap-4 items-center justify-between text-xs text-charcoal">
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

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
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

          {filteredProducts.length === 0 ? (
            <div className="py-20 text-center border border-dashed border-[#c4c7c7] rounded-md">
              <p className="font-serif text-base italic text-muted-gray">No se han encontrado prendas en esta selección.</p>
              <button
                onClick={() => setSelectedCategory("All")}
                className="mt-4 bg-charcoal text-cream font-sans text-xs tracking-wider uppercase px-5 py-2.5 rounded-md cursor-pointer"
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
                  onQuickView={() => {}}
                  onAddToFavorites={onToggleFavorites}
                  isFavorite={favorites.some(f => f.id === product.id)}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* AI DESIGN LAB SECTION */}
      <AIDesignLab />
    </>
  );
}
