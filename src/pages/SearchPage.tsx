import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Search, X } from "lucide-react";
import { Product } from "../types";
import ProductCard from "../components/ProductCard";

interface SearchPageProps {
  products: Product[];
  favorites: Product[];
  onToggleFavorites: (product: Product) => void;
  onAddToCart: (product: Product, size: string) => void;
}

export default function SearchPage({
  products,
  favorites,
  onToggleFavorites,
  onAddToCart
}: SearchPageProps) {
  const [query, setQuery] = useState("");

  const filtered = products.filter((p) => {
    if (p.visibleInStore === false || p.visibleInSearch === false) return false;
    if (!query.trim()) return false; // Show nothing or empty state initially
    const q = query.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.seo?.metaTitle?.toLowerCase().includes(q) ||
      p.colorsAvailable?.some(c => c.toLowerCase().includes(q))
    );
  });

  return (
    <div className="mx-auto max-w-[1440px] w-full px-5 md:px-16 py-12 flex-grow">
      <Helmet>
        <title>Buscar prendas — KeVICIO.store</title>
        <meta name="description" content="Busca y explora prendas de archivo, moda circular y sastrería atemporal en KeVICIO.store." />
      </Helmet>

      <div className="mb-10 text-center">
        <h1 className="font-serif text-3xl md:text-4xl text-charcoal italic tracking-wide mb-2">
          Buscar en el Archivo
        </h1>
        <p className="font-sans text-xs text-muted-gray uppercase tracking-widest">
          Encuentra tu silueta atemporal
        </p>
      </div>

      {/* Large Search Bar */}
      <div className="relative max-w-xl mx-auto mb-16">
        <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-muted-gray pointer-events-none">
          <Search size={18} />
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ej: Abrigo lana, Jeans, Negro, Oversized..."
          className="w-full bg-white border border-[#c4c7c7] py-3.5 pl-11 pr-10 focus:outline-none focus:border-charcoal rounded-full text-sm placeholder:text-muted-gray/70 text-charcoal shadow-xs"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute inset-y-0 right-0 flex items-center pr-4 text-muted-gray hover:text-charcoal cursor-pointer"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Results grid */}
      {!query.trim() ? (
        <div className="text-center py-12 border border-dashed border-[#c4c7c7] rounded-md bg-[#fbf9f8]/40">
          <p className="font-serif text-sm italic text-muted-gray">
            Escribe algo arriba para iniciar tu búsqueda en nuestro catálogo curado.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-[#c4c7c7] rounded-md bg-[#fbf9f8]/40">
          <p className="font-serif text-base italic text-muted-gray">
            No encontramos resultados para "{query}"
          </p>
          <p className="font-sans text-[11px] text-muted-gray mt-1">
            Intenta usando términos más genéricos o busca otra prenda.
          </p>
        </div>
      ) : (
        <div>
          <h2 className="font-sans text-xs font-semibold tracking-widest text-muted-gray uppercase mb-6">
            Resultados encontrados ({filtered.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {filtered.map((product) => (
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
        </div>
      )}
    </div>
  );
}
