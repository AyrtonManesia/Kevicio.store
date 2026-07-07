import React from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import { Product } from "../types";
import ProductCard from "../components/ProductCard";

interface WishlistPageProps {
  favorites: Product[];
  onToggleFavorites: (product: Product) => void;
  onAddToCart: (product: Product, size: string) => void;
}

export default function WishlistPage({
  favorites,
  onToggleFavorites,
  onAddToCart
}: WishlistPageProps) {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-[1440px] w-full px-5 md:px-16 py-12 flex-grow">
      <Helmet>
        <title>Favoritos / Lista de deseos — KeVICIO.store</title>
        <meta name="description" content="Tu colección personal de prendas de archivo guardadas en KeVICIO.store." />
      </Helmet>

      <div className="mb-10 text-center">
        <h1 className="font-serif text-3xl md:text-4xl text-charcoal italic tracking-wide mb-2">
          Tu Lista de Deseos
        </h1>
        <p className="font-sans text-xs text-muted-gray uppercase tracking-widest">
          Tus prendas de archivo favoritas
        </p>
      </div>

      {favorites.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-[#c4c7c7] rounded-md bg-[#fbf9f8]/40 max-w-lg mx-auto">
          <div className="w-12 h-12 bg-red-50 text-brand-pink flex items-center justify-center rounded-full mx-auto mb-4 border border-brand-pink-light/30">
            <Heart size={20} className="fill-brand-pink" />
          </div>
          <p className="font-serif text-base italic text-muted-gray mb-6">
            Aún no has guardado ninguna prenda en favoritos.
          </p>
          <button
            onClick={() => navigate("/")}
            className="bg-charcoal text-cream font-sans text-xs font-semibold tracking-widest uppercase py-3.5 px-8 transition-colors cursor-pointer rounded-[14px]"
          >
            Explorar Tienda
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {favorites.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={() => {}}
              onAddToFavorites={onToggleFavorites}
              isFavorite={true}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
}
