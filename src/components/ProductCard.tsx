import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Heart, ShoppingBag } from "lucide-react";
import { Product } from "../types";
import { useCurrency } from "../context/CurrencyContext";

interface ProductCardProps {
  key?: string | number;
  product: Product;
  onQuickView: (product: Product) => void;
  onAddToFavorites: (product: Product) => void;
  isFavorite: boolean;
  onAddToCart: (product: Product, size: string) => void;
}

export default function ProductCard({
  product,
  onQuickView,
  onAddToFavorites,
  isFavorite,
  onAddToCart
}: ProductCardProps) {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const { formatPrice } = useCurrency();

  const isFeatured = product.homepagePosition === "Featured Products";

  return (
    <div
      className={`group flex flex-col gap-4 relative bg-white hover:shadow-lg hover:shadow-brand-pink/5 p-3 rounded-[18px] transition-all duration-300 border ${
        isFeatured 
          ? "border-brand-pink/40 shadow-xs ring-1 ring-brand-pink-light" 
          : "border-transparent hover:border-brand-pink-light"
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <div 
        className={`aspect-[3/4] w-full overflow-hidden relative cursor-pointer rounded-[18px] border ${
          isFeatured 
            ? "bg-brand-pink-bg/40 border-brand-pink/30" 
            : "bg-brand-pink-bg border-brand-pink-light/30"
        }`}
        onClick={() => navigate(`/product/${product.id}`)}
      >
        {/* Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
          {isFeatured && (
            <span className="bg-brand-pink text-white font-sans text-[9px] font-bold tracking-[0.15em] uppercase px-3 py-1 rounded-full shadow-sm flex items-center gap-1 animate-pulse">
              <span>★</span> Destacado
            </span>
          )}
          {product.isNew && (
            <span className="bg-charcoal text-white font-sans text-[9px] font-bold tracking-[0.15em] uppercase px-3 py-1 rounded-full shadow-sm">
              Nuevo
            </span>
          )}
          {product.isSale && (
            <span className="bg-[#E11D48] text-white font-sans text-[9px] font-bold tracking-[0.15em] uppercase px-3 py-1 rounded-full shadow-sm">
              {product.discountPrice && product.price ? `-${Math.round((1 - product.discountPrice / product.price) * 100)}%` : "Oferta"}
            </span>
          )}
        </div>

        {/* Favorite overlay button (top right) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddToFavorites(product);
          }}
          className={`absolute top-3 right-3 z-10 p-2 rounded-full backdrop-blur-md shadow-sm transition-all duration-300 cursor-pointer ${
            isFavorite 
              ? "bg-brand-pink-light text-brand-pink border border-brand-pink-light" 
              : "bg-white/90 text-charcoal hover:bg-brand-pink-light hover:text-brand-pink border border-transparent hover:border-brand-pink-light"
          }`}
          aria-label="Add to favorites"
        >
          <Heart 
            size={14} 
            strokeWidth={1.75} 
            className={isFavorite ? "fill-current text-brand-pink" : "text-charcoal group-hover:text-brand-pink"} 
          />
        </button>

        {/* Product Images (Smooth swap) */}
        <img
          src={isHovered ? product.hoverImage : product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          width="400"
          height="533"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-103"
        />

        {/* Image Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-pink-bg/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        {/* Quick View Button overlay (center bottom) */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 w-[92%] opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/product/${product.id}`);
            }}
            className="flex-1 flex items-center justify-center gap-1.5 bg-white text-charcoal border border-brand-pink-light/80 font-sans text-[10px] font-semibold tracking-wider uppercase py-2 px-3 rounded-[18px] shadow-sm hover:bg-brand-pink-light hover:text-brand-pink transition-all duration-300 cursor-pointer"
          >
            <Eye size={12} className="text-brand-pink" />
            Ver Detalle
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              const size = product.sizeAvailable[0] || "S";
              onAddToCart(product, size);
            }}
            className="p-2.5 bg-brand-pink hover:bg-brand-pink-hover text-white rounded-[18px] shadow-sm transition-colors duration-300 cursor-pointer flex items-center justify-center border border-brand-pink"
            title="Agregar al Carrito"
          >
            <ShoppingBag size={13} strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Description and metadata */}
      <div className="flex flex-col px-1.5 pb-1">
        <div className="flex justify-between items-start gap-2">
          <h3 
            onClick={() => navigate(`/product/${product.id}`)}
            className="font-serif text-base text-charcoal hover:text-brand-pink cursor-pointer italic leading-tight transition-colors duration-200"
          >
            {product.name}
          </h3>
          <div className="flex flex-col items-end shrink-0">
            {product.discountPrice ? (
              <div className="flex items-center gap-1.5">
                <span className="font-sans text-[11px] text-muted-gray line-through">
                  {formatPrice(product.price)}
                </span>
                <span className="font-sans text-sm font-semibold text-brand-pink">
                  {formatPrice(product.discountPrice)}
                </span>
              </div>
            ) : (
              <span className="font-sans text-sm font-semibold text-charcoal">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
        </div>
        <p className="font-sans text-[11px] text-muted-gray line-clamp-1 mt-1">
          {product.category} — {product.description}
        </p>
      </div>

      {/* Decorative keyline line on active group */}
      <div className="h-[1px] bg-brand-pink-light/30 w-0 group-hover:w-full transition-all duration-500 mt-1" />
    </div>
  );
}
