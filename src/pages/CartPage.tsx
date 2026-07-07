import React from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { Trash2, ShoppingBag, Plus, Minus, ArrowRight } from "lucide-react";
import { CartItem } from "../types";
import { useCurrency } from "../context/CurrencyContext";

interface CartPageProps {
  cart: CartItem[];
  onUpdateQuantity: (productId: string, size: string, qty: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onClearCart: () => void;
}

export default function CartPage({
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart
}: CartPageProps) {
  const navigate = useNavigate();
  const { formatPrice } = useCurrency();

  const totalAmount = cart.reduce((sum, item) => {
    const price = item.product.isSale && item.product.discountPrice ? item.product.discountPrice : item.product.price;
    return sum + price * item.quantity;
  }, 0);

  return (
    <div className="mx-auto max-w-[1440px] w-full px-5 md:px-16 py-12 flex-grow">
      <Helmet>
        <title>Tu Bolsa de Compras — KeVICIO.store</title>
        <meta name="description" content="Revisa los artículos guardados en tu bolsa de compras antes de realizar el checkout en KeVICIO.store." />
      </Helmet>

      <div className="mb-10 text-center">
        <h1 className="font-serif text-3xl md:text-4xl text-charcoal italic tracking-wide mb-2">
          Bolsa de Compras
        </h1>
        <p className="font-sans text-xs text-muted-gray uppercase tracking-widest">
          Tus prendas seleccionadas
        </p>
      </div>

      {cart.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-[#c4c7c7] rounded-md bg-[#fbf9f8]/40 max-w-lg mx-auto">
          <div className="w-12 h-12 bg-charcoal/5 text-charcoal flex items-center justify-center rounded-full mx-auto mb-4 border border-charcoal/10">
            <ShoppingBag size={20} strokeWidth={1.5} />
          </div>
          <p className="font-serif text-base italic text-muted-gray mb-6">
            Tu bolsa de compras está vacía.
          </p>
          <button
            onClick={() => navigate("/")}
            className="bg-charcoal text-cream font-sans text-xs font-semibold tracking-widest uppercase py-3.5 px-8 transition-colors cursor-pointer rounded-[14px]"
          >
            Explorar Catálogo
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-10">
          {/* Cart Items List */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <div className="flex justify-between items-center pb-4 border-b border-[#c4c7c7]">
              <span className="font-sans text-xs font-semibold text-charcoal">
                Artículos ({cart.reduce((s, i) => s + i.quantity, 0)})
              </span>
              <button
                onClick={onClearCart}
                className="font-sans text-[10px] text-red-600 hover:text-red-800 uppercase tracking-widest font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Trash2 size={12} />
                Vaciar Bolsa
              </button>
            </div>

            <div className="flex flex-col divide-y divide-[#c4c7c7]/30">
              {cart.map((item) => {
                const finalPrice = item.product.isSale && item.product.discountPrice ? item.product.discountPrice : item.product.price;
                return (
                  <div key={`${item.product.id}-${item.selectedSize}`} className="py-6 flex gap-4 md:gap-6 items-start">
                    {/* Item Image */}
                    <div className="w-20 md:w-24 aspect-[3/4] overflow-hidden bg-[#f5f3f3] rounded-md border border-[#c4c7c7]/30 shrink-0">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        referrerPolicy="no-referrer"
                        width="100"
                        height="133"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-grow flex flex-col gap-1.5 min-w-0">
                      <div className="flex justify-between gap-4">
                        <h3 className="font-serif text-base italic text-charcoal truncate">
                          {item.product.name}
                        </h3>
                        <span className="font-sans text-sm font-semibold text-charcoal shrink-0">
                          {formatPrice(finalPrice * item.quantity)}
                        </span>
                      </div>
                      <p className="font-sans text-[10px] text-muted-gray uppercase tracking-wider">
                        Talla: <span className="font-bold text-charcoal">{item.selectedSize}</span>
                      </p>
                      
                      <div className="flex justify-between items-center mt-3">
                        {/* Quantity controls */}
                        <div className="flex items-center border border-[#c4c7c7] rounded-md overflow-hidden bg-white">
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.selectedSize, item.quantity - 1)}
                            className="p-2 hover:bg-[#f5f3f3] text-charcoal transition-colors cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={10} />
                          </button>
                          <span className="px-3 font-sans text-xs text-charcoal font-semibold select-none">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.selectedSize, item.quantity + 1)}
                            className="p-2 hover:bg-[#f5f3f3] text-charcoal transition-colors cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus size={10} />
                          </button>
                        </div>

                        {/* Remove item */}
                        <button
                          onClick={() => onRemoveItem(item.product.id, item.selectedSize)}
                          className="font-sans text-[10px] text-muted-gray hover:text-red-600 transition-colors uppercase tracking-wider cursor-pointer"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cart Summary */}
          <div className="lg:col-span-4 bg-[#fbf9f8] border border-[#c4c7c7] p-6 md:p-8 rounded-[18px] self-start flex flex-col gap-6">
            <h2 className="font-serif text-xl italic text-charcoal">Resumen del Pedido</h2>
            <div className="h-[1px] bg-[#c4c7c7]/50 w-full" />

            <div className="flex justify-between items-center text-xs text-muted-gray">
              <span>Subtotal</span>
              <span className="font-sans font-medium text-charcoal">{formatPrice(totalAmount)}</span>
            </div>

            <div className="flex justify-between items-center text-xs text-muted-gray">
              <span>Envío</span>
              <span className="font-sans font-medium text-[#0f8a5f] uppercase tracking-wider">Gratis</span>
            </div>

            <div className="h-[1px] bg-[#c4c7c7]/50 w-full" />

            <div className="flex justify-between items-baseline">
              <span className="font-serif text-lg italic text-charcoal">Total</span>
              <span className="font-sans text-xl font-bold text-charcoal">{formatPrice(totalAmount)}</span>
            </div>

            <button
              onClick={() => navigate("/checkout")}
              className="bg-brand-pink text-white hover:bg-brand-pink-hover font-sans text-xs font-semibold tracking-widest uppercase h-13 flex items-center justify-center gap-2 rounded-[18px] shadow-sm transition-all duration-300 w-full cursor-pointer mt-4"
            >
              Iniciar Checkout
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
