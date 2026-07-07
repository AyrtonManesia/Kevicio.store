import { X, Trash2, ShoppingBag, Heart } from "lucide-react";
import { Product } from "../types";
import { useCurrency } from "../context/CurrencyContext";

interface FavoritesDrawerProps {
  favorites: Product[];
  onClose: () => void;
  onRemoveFavorite: (product: Product) => void;
  onAddToCart: (product: Product, size: string) => void;
}

export default function FavoritesDrawer({
  favorites,
  onClose,
  onRemoveFavorite,
  onAddToCart
}: FavoritesDrawerProps) {
  const { formatPrice } = useCurrency();

  return (
    <div className="fixed inset-0 z-[250] flex justify-end bg-black/60 backdrop-blur-xs animate-fade-in">
      {/* Click outside to close */}
      <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

      {/* Drawer Container */}
      <div className="relative h-full w-full max-w-[420px] bg-cream text-charcoal shadow-2xl flex flex-col z-10 border-l border-[#c4c7c7] animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#c4c7c7]">
          <div className="flex items-center gap-2">
            <Heart size={18} strokeWidth={1.5} className="fill-brand-pink text-brand-pink" />
            <h2 className="font-serif text-lg font-bold tracking-widest uppercase">
              Mis Favoritos
            </h2>
            <span className="text-xs text-muted-gray">
              ({favorites.length})
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-charcoal hover:opacity-75 transition-colors cursor-pointer"
            aria-label="Cerrar"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>

        {/* Wishlist Scrollable List */}
        <div className="flex-grow overflow-y-auto p-6 flex flex-col gap-5">
          {favorites.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <span className="p-4 bg-[#f5f3f3] text-muted-gray rounded-full mb-4">
                <Heart size={24} />
              </span>
              <p className="font-serif text-base italic text-charcoal">
                No tienes favoritos guardados
              </p>
              <p className="font-sans text-xs text-muted-gray mt-1.5 max-w-[200px]">
                Explora nuestras colecciones y haz clic en el corazón para guardar tus tesoros de archivo.
              </p>
              <button
                onClick={onClose}
                className="mt-6 bg-charcoal text-cream font-sans text-[10px] font-semibold tracking-widest uppercase py-3 px-6 hover:bg-muted-gray transition-all cursor-pointer"
              >
                Explorar Guardarropa
              </button>
            </div>
          ) : (
            favorites.map((product) => {
              const price = product.discountPrice || product.price;
              return (
                <div
                  key={product.id}
                  className="flex gap-4 pb-4 border-b border-[#c4c7c7]/40 last:border-0"
                >
                  {/* Thumbnail */}
                  <div className="w-18 aspect-[3/4] bg-white overflow-hidden flex-shrink-0 border border-[#c4c7c7]/50">
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      width="72"
                      height="96"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Info and action */}
                  <div className="flex-grow flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-1">
                        <h4 className="font-serif text-sm italic text-charcoal line-clamp-1">
                          {product.name}
                        </h4>
                        <span className="font-sans font-semibold text-charcoal ml-auto">
                          {formatPrice(price)}
                        </span>
                      </div>
                      <span className="font-sans text-[10px] tracking-wider text-muted-gray uppercase block mt-0.5">
                        {product.category}
                      </span>
                    </div>

                    {/* Action row: Move to Bag or Delete */}
                    <div className="flex justify-between items-center mt-3">
                      <button
                        onClick={() => {
                          onAddToCart(product, product.sizeAvailable[0] || "S");
                          onRemoveFavorite(product);
                        }}
                        className="flex items-center gap-1.5 bg-brand-pink text-white font-sans text-[9px] font-bold tracking-wider uppercase py-1.5 px-3.5 hover:bg-brand-pink-hover transition-colors cursor-pointer rounded-[12px]"
                      >
                        <ShoppingBag size={10} />
                        Mover a Bolsa
                      </button>

                      <button
                        onClick={() => onRemoveFavorite(product)}
                        className="p-1.5 text-muted-gray hover:text-[#ba1a1a] transition-colors cursor-pointer"
                        title="Quitar de Favoritos"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="p-6 bg-[#f5f3f3] border-t border-[#c4c7c7] text-center">
          <p className="font-sans text-[10px] text-muted-gray uppercase tracking-widest leading-relaxed">
            Tus favoritos se sincronizan de forma exclusiva durante tu sesión de lookbook activa.
          </p>
        </div>
      </div>
    </div>
  );
}
