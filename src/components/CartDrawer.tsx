import React, { useState } from "react";
import { X, Trash2, Plus, Minus, CreditCard, ShoppingBag, Sparkles } from "lucide-react";
import { CartItem } from "../types";
import { useCurrency } from "../context/CurrencyContext";

interface CartDrawerProps {
  cart: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, size: string, quantity: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onClearCart: () => void;
  onStartCheckout: () => void;
}

export default function CartDrawer({
  cart,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onStartCheckout
}: CartDrawerProps) {
  const { formatPrice } = useCurrency();
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "success">("cart");
  const [email, setEmail] = useState("");
  const [fullname, setFullname] = useState("");

  const subtotal = cart.reduce((total, item) => {
    const price = item.product.discountPrice || item.product.price;
    return total + price * item.quantity;
  }, 0);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutStep("success");
  };

  return (
    <div className="fixed inset-0 z-[250] flex justify-end bg-black/60 backdrop-blur-xs animate-fade-in">
      {/* Click outside to close */}
      <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

      {/* Drawer content */}
      <div className="relative h-full w-full max-w-[420px] bg-cream text-charcoal shadow-2xl flex flex-col z-10 border-l border-[#c4c7c7] animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#c4c7c7]">
          <div className="flex items-center gap-2">
            <ShoppingBag size={18} strokeWidth={1.5} />
            <h2 className="font-serif text-lg font-bold tracking-widest uppercase">
              Bolsa de Compra
            </h2>
            <span className="text-xs text-muted-gray">
              ({cart.length})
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

        {checkoutStep === "cart" ? (
          <>
            {/* Scrollable list of items */}
            <div className="flex-grow overflow-y-auto p-6 flex flex-col gap-5">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <span className="p-4 bg-[#f5f3f3] text-muted-gray rounded-full mb-4">
                    <ShoppingBag size={24} />
                  </span>
                  <p className="font-serif text-base italic text-charcoal">
                    Tu bolsa está vacía
                  </p>
                  <p className="font-sans text-xs text-muted-gray mt-1.5 max-w-[200px]">
                    Explora nuestras colecciones de archivo y selecciona prendas eternas.
                  </p>
                  <button
                    onClick={onClose}
                    className="mt-6 bg-charcoal text-cream font-sans text-[10px] font-semibold tracking-widest uppercase py-3 px-6 hover:bg-muted-gray transition-all cursor-pointer"
                  >
                    Seguir Comprando
                  </button>
                </div>
              ) : (
                cart.map((item) => {
                  const price = item.product.discountPrice || item.product.price;
                  return (
                    <div
                      key={`${item.product.id}-${item.selectedSize}`}
                      className="flex gap-4 pb-4 border-b border-[#c4c7c7]/40 last:border-0"
                    >
                      {/* Product Thumbnail */}
                      <div className="w-18 aspect-[3/4] bg-white overflow-hidden flex-shrink-0 border border-[#c4c7c7]/50">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          width="72"
                          height="96"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Info & Quantity controls */}
                      <div className="flex-grow flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between gap-1">
                            <h4 className="font-serif text-sm italic text-charcoal line-clamp-1">
                              {item.product.name}
                            </h4>
                            <span className="font-sans text-sm font-semibold text-charcoal">
                              {formatPrice(price * item.quantity)}
                            </span>
                          </div>
                          <span className="font-sans text-[10px] tracking-wider text-muted-gray uppercase block mt-0.5">
                            Categoría: {item.product.category}
                          </span>
                          <span className="font-sans text-[10px] bg-brand-pink-light/60 text-brand-pink px-2.5 py-0.5 mt-1 inline-block font-bold rounded-md">
                            Talla: {item.selectedSize}
                          </span>
                        </div>

                        {/* Adjust qty & Delete */}
                        <div className="flex justify-between items-center mt-3">
                          <div className="flex items-center border border-[#c4c7c7] h-8 bg-[#f5f3f3]">
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, item.selectedSize, item.quantity - 1)}
                              className="w-8 h-full flex items-center justify-center text-charcoal hover:bg-cream transition-colors cursor-pointer"
                              aria-label="Disminuir"
                            >
                              <Minus size={10} />
                            </button>
                            <span className="w-8 text-center font-sans text-xs font-medium">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, item.selectedSize, item.quantity + 1)}
                              className="w-8 h-full flex items-center justify-center text-charcoal hover:bg-cream transition-colors cursor-pointer"
                              aria-label="Aumentar"
                            >
                              <Plus size={10} />
                            </button>
                          </div>

                          <button
                            onClick={() => onRemoveItem(item.product.id, item.selectedSize)}
                            className="p-1.5 text-muted-gray hover:text-[#ba1a1a] transition-colors cursor-pointer"
                            aria-label="Eliminar"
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

            {/* Footer Summary / Checkout Form */}
            {cart.length > 0 && (
              <div className="p-6 bg-[#f5f3f3] border-t border-[#c4c7c7] flex flex-col gap-4">
                {/* Cost values */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between text-xs text-muted-gray font-sans tracking-wide">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-gray font-sans tracking-wide">
                    <span>Envío</span>
                    <span className="text-[#0f8a5f] font-semibold">CORTESÍA</span>
                  </div>
                  <div className="editorial-line w-full my-1" />
                  <div className="flex justify-between text-base font-bold text-charcoal font-sans">
                    <span>Total Estimado</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                </div>

                {/* Real checkout action */}
                <div className="flex flex-col gap-2 mt-2">
                  <p className="font-sans text-[10px] text-muted-gray uppercase tracking-wider text-center">
                    Garantía KeVICIO de Autenticidad y Envío Prioritario
                  </p>

                  <button
                    onClick={() => {
                      onClose();
                      onStartCheckout();
                    }}
                    className="mt-2 w-full bg-brand-pink text-white hover:bg-brand-pink-hover font-sans text-xs font-semibold tracking-widest uppercase h-12 flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer shadow-md rounded-[18px]"
                  >
                    <CreditCard size={14} />
                    Iniciar Pago Seguro • {formatPrice(subtotal)}
                  </button>

                  <div className="flex items-center justify-center gap-3 mt-2 text-[9px] text-muted-gray uppercase font-semibold">
                    <span>Mercado Pago</span>
                    <span>•</span>
                    <span>Stripe</span>
                    <span>•</span>
                    <span>PayPal</span>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Success Screen */
          <div className="flex-grow flex flex-col items-center justify-center p-8 text-center bg-[#fbf9f8] animate-fade-in">
            <span className="p-4 bg-[#0f8a5f]/10 text-[#0f8a5f] rounded-full mb-5">
              <Sparkles size={32} />
            </span>
            <h3 className="font-serif text-xl italic text-charcoal mb-2">
              ¡Pedido Procesado Exclusivamente!
            </h3>
            <p className="font-sans text-xs text-muted-gray leading-relaxed max-w-[280px]">
              Estimado/a <strong>{fullname}</strong>, hemos registrado tu pedido de archivo de lujo.
            </p>
            <div className="my-6 p-4 bg-[#f5f3f3] border border-[#c4c7c7]/50 w-full text-left">
              <span className="font-sans text-[9px] tracking-wider text-muted-gray uppercase block">
                TICKET DE TRANSACCIÓN
              </span>
              <span className="font-sans text-xs text-charcoal block mt-1">
                <strong>Referencia:</strong> KEV-{Math.floor(100000 + Math.random() * 900000)}
              </span>
              <span className="font-sans text-xs text-charcoal block">
                <strong>Importe Total:</strong> {formatPrice(subtotal)}
              </span>
              <span className="font-sans text-xs text-charcoal block">
                <strong>Envío:</strong> Express Premium
              </span>
            </div>
            <p className="font-sans text-[11px] text-muted-gray leading-relaxed mb-6">
              Hemos enviado los detalles del seguimiento de cortesía a su correo <strong>{email}</strong>. Bienvenido/a al círculo de colección de KeVICIO.store.
            </p>
            <button
              onClick={() => {
                onClearCart();
                setCheckoutStep("cart");
                onClose();
              }}
              className="w-full bg-charcoal text-cream font-sans text-xs font-semibold tracking-widest uppercase h-12 hover:bg-muted-gray transition-colors cursor-pointer"
            >
              Continuar Coleccionando
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
