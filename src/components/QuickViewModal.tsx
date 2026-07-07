import { useState } from "react";
import { X, Heart, ShoppingBag, ShieldCheck, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";
import { Product } from "../types";
import { useCurrency } from "../context/CurrencyContext";

interface QuickViewModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, size: string) => void;
  onAddToFavorites: (product: Product) => void;
  isFavorite: boolean;
}

export default function QuickViewModal({
  product,
  onClose,
  onAddToCart,
  onAddToFavorites,
  isFavorite
}: QuickViewModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [activeTab, setActiveTab] = useState<string>("details"); // details, care
  const [detailsExpanded, setDetailsExpanded] = useState(true);
  const [careExpanded, setCareExpanded] = useState(false);
  const [mainImage, setMainImage] = useState(product.image);
  const { formatPrice } = useCurrency();

  const handleAddToCart = () => {
    const size = selectedSize || product.sizeAvailable[0] || "S";
    onAddToCart(product, size);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      {/* Click outside container to close */}
      <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

      <div className="relative w-full max-w-4xl bg-cream text-charcoal shadow-2xl overflow-y-auto max-h-[90vh] md:max-h-none border border-brand-pink-light/30 rounded-[18px] md:grid md:grid-cols-12 gap-0 z-10 animate-fade-in">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 bg-cream/90 rounded-full border border-[#c4c7c7] hover:bg-charcoal hover:text-cream transition-colors duration-300 cursor-pointer"
          aria-label="Cerrar"
        >
          <X size={18} strokeWidth={1.5} />
        </button>

        {/* Column 1: Image Showcase (Col-Span 5) */}
        <div className="md:col-span-6 flex flex-col p-6 md:p-10 border-b md:border-b-0 md:border-r border-[#c4c7c7] bg-[#f5f3f3]/50">
          <div className="aspect-[3/4] w-full overflow-hidden relative mb-4 bg-white">
            <img
              src={mainImage}
              alt={product.name}
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              width="450"
              height="600"
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>

          {/* Alternate thumbnails */}
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => setMainImage(product.image)}
              className={`aspect-[3/4] overflow-hidden border ${
                mainImage === product.image ? "border-charcoal scale-95" : "border-[#c4c7c7] hover:border-charcoal"
              } transition-all duration-300`}
            >
              <img
                src={product.image}
                alt="Frontal"
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                width="150"
                height="200"
                className="w-full h-full object-cover"
              />
            </button>
            <button
              onClick={() => setMainImage(product.hoverImage)}
              className={`aspect-[3/4] overflow-hidden border ${
                mainImage === product.hoverImage ? "border-charcoal scale-95" : "border-[#c4c7c7] hover:border-charcoal"
              } transition-all duration-300`}
            >
              <img
                src={product.hoverImage}
                alt="Detalle"
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                width="150"
                height="200"
                className="w-full h-full object-cover"
              />
            </button>
            {/* Third view using Picsum / dynamic fallback */}
            <button
              onClick={() => setMainImage("https://picsum.photos/seed/editorial/600/800")}
              className={`aspect-[3/4] overflow-hidden border ${
                mainImage === "https://picsum.photos/seed/editorial/600/800" ? "border-charcoal scale-95" : "border-[#c4c7c7] hover:border-charcoal"
              } transition-all duration-300`}
            >
              <img
                src="https://picsum.photos/seed/editorial/600/800"
                alt="Lookbook Contexto"
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                width="150"
                height="200"
                className="w-full h-full object-cover"
              />
            </button>
          </div>
        </div>

        {/* Column 2: Details & Choices (Col-Span 7) */}
        <div className="md:col-span-6 flex flex-col p-6 md:p-10 justify-between">
          <div>
            {/* Header Metadata */}
            <span className="font-sans text-[10px] tracking-[0.2em] font-semibold text-muted-gray uppercase block mb-1">
              {product.category}
            </span>
            <h2 className="font-serif text-2xl md:text-3xl text-charcoal italic tracking-wide mb-3">
              {product.name}
            </h2>

            {/* Price section */}
            <div className="flex items-baseline gap-2.5 mb-6">
              {product.discountPrice ? (
                <>
                  <span className="font-sans text-lg font-bold text-[#ba1a1a]">
                    {formatPrice(product.discountPrice)}
                  </span>
                  <span className="font-sans text-sm text-muted-gray line-through">
                    {formatPrice(product.price)}
                  </span>
                </>
              ) : (
                <span className="font-sans text-lg font-medium text-charcoal">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>

            {/* Sizes selector */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-3">
                <span className="font-sans text-[11px] font-bold tracking-widest text-charcoal uppercase">
                  Seleccionar Talla
                </span>
                <button className="font-sans text-[10px] tracking-wider text-muted-gray hover:text-charcoal underline cursor-pointer">
                  Guía de Tallas
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizeAvailable.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`h-11 min-w-11 px-3 border flex items-center justify-center font-sans text-xs transition-all duration-300 cursor-pointer ${
                      selectedSize === size
                        ? "bg-brand-pink text-white border-brand-pink font-bold rounded-md"
                        : "border-[#c4c7c7] text-charcoal hover:border-brand-pink hover:text-brand-pink rounded-md"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Call to actions */}
            <div className="flex gap-3 mb-6">
              <button
                onClick={handleAddToCart}
                className="flex-grow flex items-center justify-center gap-3 bg-brand-pink text-white hover:bg-brand-pink-hover font-sans text-xs font-semibold tracking-widest uppercase h-13 active:scale-98 transition-all duration-300 cursor-pointer rounded-[18px]"
              >
                <ShoppingBag size={14} />
                Añadir a la bolsa
              </button>

              <button
                onClick={() => onAddToFavorites(product)}
                className={`w-13 border h-13 flex items-center justify-center transition-all duration-300 cursor-pointer rounded-[18px] ${
                  isFavorite
                    ? "border-brand-pink text-brand-pink bg-brand-pink-light/30"
                    : "border-[#c4c7c7] text-charcoal hover:border-brand-pink hover:text-brand-pink"
                }`}
                aria-label="Add to Favorites"
              >
                <Heart size={16} className={isFavorite ? "fill-brand-pink text-brand-pink" : ""} />
              </button>
            </div>

            {/* Courier shipping callout */}
            <div className="flex items-center gap-3 p-3 bg-[#f5f3f3]/50 border border-[#c4c7c7]/40 mb-6">
              <ShieldCheck size={16} className="text-muted-gray" />
              <span className="font-sans text-[10px] text-muted-gray tracking-wide uppercase leading-normal">
                Envío de cortesía a todo el mundo en todos los pedidos.
              </span>
            </div>

            {/* Accordion tabs */}
            <div className="border-t border-[#c4c7c7] pt-4">
              {/* Accordion 1: Artesanía y Detalles */}
              <div className="border-b border-[#c4c7c7] pb-3">
                <button
                  onClick={() => setDetailsExpanded(!detailsExpanded)}
                  className="w-full flex justify-between items-center py-2 font-sans text-[11px] font-bold tracking-widest text-charcoal uppercase text-left cursor-pointer"
                >
                  Artesanía y Detalles
                  {detailsExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
                {detailsExpanded && (
                  <p className="font-sans text-xs text-muted-gray leading-relaxed mt-2 pl-1">
                    {product.description} Confeccionado éticamente empleando hilos procedentes de herencia, con costuras reforzadas a mano y silueta de caída escultural atemporal que resiste las modas.
                  </p>
                )}
              </div>

              {/* Accordion 2: Composición y Cuidados */}
              <div className="border-b border-[#c4c7c7] pb-3">
                <button
                  onClick={() => setCareExpanded(!careExpanded)}
                  className="w-full flex justify-between items-center py-2 font-sans text-[11px] font-bold tracking-widest text-charcoal uppercase text-left cursor-pointer"
                >
                  Composición y Cuidados
                  {careExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
                {careExpanded && (
                  <p className="font-sans text-xs text-muted-gray leading-relaxed mt-2 pl-1">
                    100% Fibra Orgánica o Tejido de herencia natural. Lavar únicamente en seco o a mano con detergente ecológico neutro en frío. No secar en tambor para preservar las fibras de archivo.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
