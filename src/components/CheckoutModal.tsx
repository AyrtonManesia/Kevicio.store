import React, { useState } from "react";
import { X, Lock, Check, CreditCard, ShoppingBag, Sparkles, AlertCircle, HelpCircle, ArrowRight } from "lucide-react";
import { CartItem, Product } from "../types";
import { useCurrency } from "../context/CurrencyContext";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  onClearCart: () => void;
  onOrderCompleted: (newOrder: any, updatedProducts: Product[]) => void;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  cart,
  products,
  onClearCart,
  onOrderCompleted
}: CheckoutModalProps) {
  const { formatPrice } = useCurrency();
  const [step, setStep] = useState<"shipping" | "payment" | "success">("shipping");
  
  // Shipping form state
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [dni, setDni] = useState("");
  const [country, setCountry] = useState("España");

  // Payment method selection
  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "mercadopago" | "paypal">("stripe");
  
  // Payment states
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isSimulated, setIsSimulated] = useState(false);
  const [orderId, setOrderId] = useState("");
  
  // Credit card details for Stripe / MP inline
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [cardName, setCardName] = useState("");

  if (!isOpen) return null;

  const subtotal = cart.reduce((total, item) => {
    const price = item.product.discountPrice || item.product.price;
    return total + price * item.quantity;
  }, 0);

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setStep("payment");
  };

  const processPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setPaymentError(null);

    try {
      const payload = {
        amount: subtotal,
        currency: "EUR",
        email: email,
        fullname: fullname,
        description: `Colección KeVICIO: ${cart.map(i => `${i.product.name} (${i.selectedSize})`).join(", ")}`,
        items: cart.map(item => ({
          id: item.product.id,
          name: item.product.name,
          price: item.product.discountPrice || item.product.price,
          quantity: item.quantity,
          size: item.selectedSize,
          color: item.selectedColor || "Único"
        })),
        payer: {
          name: fullname,
          email: email,
          phone: phone,
          address: `${address}, ${city}, ${postalCode}, ${country}`,
          dni: dni
        }
      };

      let endpoint = "/api/checkout/stripe";
      if (paymentMethod === "mercadopago") {
        endpoint = "/api/checkout/mercadopago";
      } else if (paymentMethod === "paypal") {
        endpoint = "/api/checkout/paypal";
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error("No se pudo iniciar el pago seguro con el servidor.");
      }

      const data = await res.json();
      setIsSimulated(!!data.isSimulation);

      // Simulate a elegant payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Generate a unique transaction id
      const finalOrderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      setOrderId(finalOrderId);

      // 1. Calculate stock deduction
      const updatedProducts = products.map(p => {
        // Find if this product is in the cart
        const cartItemsForProduct = cart.filter(item => item.product.id === p.id);
        if (cartItemsForProduct.length === 0) return p;

        // If it is, update its variants stock
        const updatedVariants = p.variants?.map(v => {
          const match = cartItemsForProduct.find(item => 
            item.selectedSize === v.size && 
            (!item.selectedColor || item.selectedColor.toLowerCase() === v.color.toLowerCase())
          );
          if (match) {
            return {
              ...v,
              stock: Math.max(0, v.stock - match.quantity)
            };
          }
          return v;
        });

        return {
          ...p,
          variants: updatedVariants
        };
      });

      // 2. Prepare order record for admin
      const itemsString = cart.map(item => 
        `${item.product.name} (${item.selectedSize}${item.selectedColor ? `, ${item.selectedColor}` : ""}) x${item.quantity}`
      ).join(", ");

      const newOrder = {
        id: finalOrderId,
        customer: fullname,
        email: email,
        items: itemsString,
        total: subtotal,
        status: "Pendiente",
        date: new Date().toISOString().split("T")[0],
        address: `${address}, ${city}, CP ${postalCode}, ${country}`,
        gateway: paymentMethod.toUpperCase(),
        mode: data.isSimulation ? "Simulador" : "Producción"
      };

      // 3. Trigger callback to App.tsx to update products state, localStorage, and register order
      onOrderCompleted(newOrder, updatedProducts);

      // 4. Set step to success
      setStep("success");
    } catch (err: any) {
      console.error("[Checkout Error]:", err);
      setPaymentError(err.message || "Fallo en la comunicación con la pasarela.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      {/* Container Card */}
      <div className="relative w-full max-w-5xl bg-cream text-charcoal shadow-2xl flex flex-col lg:flex-row border border-[#c4c7c7] rounded-[18px] overflow-hidden max-h-[90vh]">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 text-charcoal hover:opacity-75 transition-colors cursor-pointer bg-white/80 rounded-full border border-[#c4c7c7]"
          aria-label="Cerrar Checkout"
        >
          <X size={16} />
        </button>

        {step !== "success" ? (
          <>
            {/* Left side: Checkout Forms */}
            <div className="flex-1 p-6 md:p-8 overflow-y-auto border-r border-[#c4c7c7] h-full">
              {/* Checkout Progress Header */}
              <div className="mb-6 flex items-center gap-3 border-b border-[#c4c7c7]/60 pb-4">
                <span className="p-2 bg-charcoal/5 rounded-full text-charcoal">
                  <Lock size={16} />
                </span>
                <div>
                  <h2 className="font-serif text-xl font-bold uppercase tracking-widest text-charcoal">
                    Pago Seguro SSL
                  </h2>
                  <p className="font-sans text-[10px] text-muted-gray uppercase tracking-wider">
                    Conexión cifrada de extremo a extremo
                  </p>
                </div>
              </div>

              {/* Progress Steps Indicators */}
              <div className="flex items-center gap-4 mb-8 text-[11px] font-sans font-semibold tracking-wider text-muted-gray uppercase">
                <div className={`flex items-center gap-1.5 ${step === "shipping" ? "text-charcoal border-b border-charcoal pb-1" : "text-[#0f8a5f]"}`}>
                  <span>1. Envío</span>
                  {step !== "shipping" && <Check size={12} />}
                </div>
                <div className="w-8 h-px bg-[#c4c7c7]" />
                <div className={`flex items-center gap-1.5 ${step === "payment" ? "text-charcoal border-b border-charcoal pb-1" : ""}`}>
                  <span>2. Pasarela de Pago</span>
                </div>
              </div>

              {step === "shipping" ? (
                /* Step 1: Shipping Form */
                <form onSubmit={handleNextStep} className="flex flex-col gap-4">
                  <h3 className="font-serif text-base italic text-charcoal border-b border-[#c4c7c7]/30 pb-1.5">
                    Dirección de Entrega
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] uppercase font-bold tracking-wider text-muted-gray">
                        Nombre Completo
                      </label>
                      <input
                        type="text"
                        required
                        value={fullname}
                        onChange={(e) => setFullname(e.target.value)}
                        placeholder="Ej. Juan Pérez"
                        className="bg-white border border-[#c4c7c7] h-10 px-3 font-sans text-xs focus:outline-none focus:border-charcoal rounded-xs"
                      />
                    </div>
                    
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] uppercase font-bold tracking-wider text-muted-gray">
                        Correo Electrónico
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Ej. juan@correo.com"
                        className="bg-white border border-[#c4c7c7] h-10 px-3 font-sans text-xs focus:outline-none focus:border-charcoal rounded-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] uppercase font-bold tracking-wider text-muted-gray">
                        Teléfono Móvil
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Ej. +34 600 000 000"
                        className="bg-white border border-[#c4c7c7] h-10 px-3 font-sans text-xs focus:outline-none focus:border-charcoal rounded-xs"
                      />
                    </div>
                    
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] uppercase font-bold tracking-wider text-muted-gray">
                        DNI / Identificación (DNI, CIF, RUT)
                      </label>
                      <input
                        type="text"
                        required
                        value={dni}
                        onChange={(e) => setDni(e.target.value)}
                        placeholder="Ej. 12345678X"
                        className="bg-white border border-[#c4c7c7] h-10 px-3 font-sans text-xs focus:outline-none focus:border-charcoal rounded-xs"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase font-bold tracking-wider text-muted-gray">
                      Dirección de Envío
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Calle, Número, Piso, Puerta"
                      className="bg-white border border-[#c4c7c7] h-10 px-3 font-sans text-xs focus:outline-none focus:border-charcoal rounded-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-1 sm:col-span-1">
                      <label className="text-[10px] uppercase font-bold tracking-wider text-muted-gray">
                        Ciudad
                      </label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Ej. Madrid"
                        className="bg-white border border-[#c4c7c7] h-10 px-3 font-sans text-xs focus:outline-none focus:border-charcoal rounded-xs"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] uppercase font-bold tracking-wider text-muted-gray">
                        Código Postal
                      </label>
                      <input
                        type="text"
                        required
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="Ej. 28001"
                        className="bg-white border border-[#c4c7c7] h-10 px-3 font-sans text-xs focus:outline-none focus:border-charcoal rounded-xs"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] uppercase font-bold tracking-wider text-muted-gray">
                        País
                      </label>
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="bg-white border border-[#c4c7c7] h-10 px-3 font-sans text-xs focus:outline-none focus:border-charcoal rounded-xs cursor-pointer"
                      >
                        <option value="España">España</option>
                        <option value="Argentina">Argentina</option>
                        <option value="México">México</option>
                        <option value="Colombia">Colombia</option>
                        <option value="Chile">Chile</option>
                        <option value="Estados Unidos">Estados Unidos</option>
                        <option value="Italia">Italia</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-6 w-full bg-brand-pink text-white hover:bg-brand-pink-hover font-sans text-xs font-semibold tracking-widest uppercase h-12 flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md rounded-[18px]"
                  >
                    Continuar al Pago
                    <ArrowRight size={14} />
                  </button>
                </form>
              ) : (
                /* Step 2: Payment Gateways Selection and Details */
                <div className="flex flex-col gap-6">
                  <div>
                    <h3 className="font-serif text-base italic text-charcoal border-b border-[#c4c7c7]/30 pb-1.5 mb-4">
                      Selecciona tu Pasarela de Pago
                    </h3>
                    
                    {/* Gateways Tab buttons */}
                    <div className="grid grid-cols-3 gap-3">
                      {/* Stripe Button */}
                      <button
                        onClick={() => {
                          setPaymentMethod("stripe");
                          setPaymentError(null);
                        }}
                        className={`py-3 px-4 flex flex-col items-center justify-center gap-1.5 border transition-all cursor-pointer rounded-[18px] ${
                          paymentMethod === "stripe"
                            ? "bg-brand-pink text-white border-brand-pink shadow-sm"
                            : "bg-white text-charcoal border-[#c4c7c7] hover:border-brand-pink hover:text-brand-pink"
                        }`}
                      >
                        <CreditCard size={18} />
                        <span className="font-sans text-[10px] font-bold tracking-widest uppercase">
                          Stripe
                        </span>
                      </button>

                      {/* Mercado Pago Button */}
                      <button
                        onClick={() => {
                          setPaymentMethod("mercadopago");
                          setPaymentError(null);
                        }}
                        className={`py-3 px-4 flex flex-col items-center justify-center gap-1.5 border transition-all cursor-pointer rounded-[18px] ${
                          paymentMethod === "mercadopago"
                            ? "bg-brand-pink text-white border-brand-pink shadow-sm"
                            : "bg-white text-[#009EE3] border-[#c4c7c7] hover:border-brand-pink hover:text-brand-pink"
                        }`}
                      >
                        <div className="w-5 h-5 flex items-center justify-center font-bold text-xs rounded-full border border-current">
                          MP
                        </div>
                        <span className="font-sans text-[10px] font-bold tracking-widest uppercase">
                          M. Pago
                        </span>
                      </button>

                      {/* PayPal Button */}
                      <button
                        onClick={() => {
                          setPaymentMethod("paypal");
                          setPaymentError(null);
                        }}
                        className={`py-3 px-4 flex flex-col items-center justify-center gap-1.5 border transition-all cursor-pointer rounded-[18px] ${
                          paymentMethod === "paypal"
                            ? "bg-brand-pink text-white border-brand-pink shadow-sm"
                            : "bg-white text-[#003087] border-[#c4c7c7] hover:border-brand-pink hover:text-brand-pink"
                        }`}
                      >
                        <span className="font-sans text-xs italic font-black">
                          Pay<span className="text-brand-pink-light">Pal</span>
                        </span>
                        <span className="font-sans text-[10px] font-bold tracking-widest uppercase">
                          PayPal
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Gateway Form Content */}
                  <form onSubmit={processPayment} className="p-5 border border-[#c4c7c7] bg-white rounded-xs">
                    
                    {/* Sandbox Notification Banner */}
                    <div className="mb-5 p-3.5 bg-amber-50 border border-amber-200/80 rounded-xs flex gap-2.5 text-amber-800 text-[11px] leading-relaxed">
                      <AlertCircle size={16} className="shrink-0 text-amber-600 mt-0.5" />
                      <div>
                        <span className="font-bold uppercase tracking-wider block text-[10px] mb-0.5">
                          Pasarela en Modo Prueba / Sandbox
                        </span>
                        El servidor procesará la transacción simulando el comportamiento oficial. Si configuras las claves API en tus variables de entorno, se utilizarán las pasarelas reales correspondientes.
                      </div>
                    </div>

                    {paymentMethod === "stripe" && (
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                          <span className="font-sans text-[10px] font-bold tracking-wider text-muted-gray uppercase">
                            Pago Seguro con Tarjeta (Stripe Elements)
                          </span>
                          <Lock size={12} className="text-[#0f8a5f]" />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] uppercase font-semibold text-muted-gray">
                            Nombre en la Tarjeta
                          </label>
                          <input
                            type="text"
                            required
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            placeholder="Ej. Juan Pérez"
                            className="bg-[#fcfbfb] border border-[#c4c7c7] h-10 px-3 font-sans text-xs focus:outline-none focus:border-charcoal rounded-xs"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] uppercase font-semibold text-muted-gray">
                            Número de Tarjeta
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              required
                              maxLength={19}
                              value={cardNumber}
                              onChange={(e) => {
                                // Simple auto-spacing
                                const val = e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim();
                                setCardNumber(val);
                              }}
                              placeholder="4242 4242 4242 4242"
                              className="w-full bg-[#fcfbfb] border border-[#c4c7c7] h-10 pl-10 pr-3 font-sans text-xs focus:outline-none focus:border-charcoal rounded-xs"
                            />
                            <CreditCard size={14} className="absolute left-3.5 top-3.5 text-muted-gray" />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] uppercase font-semibold text-muted-gray">
                              Fecha de Expiración
                            </label>
                            <input
                              type="text"
                              required
                              maxLength={5}
                              value={cardExpiry}
                              onChange={(e) => {
                                let val = e.target.value;
                                if (val.length === 2 && !val.includes('/')) {
                                  val += '/';
                                }
                                setCardExpiry(val);
                              }}
                              placeholder="MM/AA"
                              className="bg-[#fcfbfb] border border-[#c4c7c7] h-10 px-3 font-sans text-xs text-center focus:outline-none focus:border-charcoal rounded-xs"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] uppercase font-semibold text-muted-gray">
                              CVC / Código de Seguridad
                            </label>
                            <input
                              type="password"
                              required
                              maxLength={4}
                              value={cardCvc}
                              onChange={(e) => setCardCvc(e.target.value)}
                              placeholder="•••"
                              className="bg-[#fcfbfb] border border-[#c4c7c7] h-10 px-3 font-sans text-xs text-center focus:outline-none focus:border-charcoal rounded-xs"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {paymentMethod === "mercadopago" && (
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                          <span className="font-sans text-[10px] font-bold tracking-wider text-[#009EE3] uppercase">
                            Mercado Pago Checkout Pro
                          </span>
                          <span className="bg-[#009EE3]/10 text-[#009EE3] text-[9px] font-bold px-2 py-0.5 uppercase tracking-wide">
                            Latinoamérica
                          </span>
                        </div>

                        <p className="font-sans text-xs text-muted-gray leading-relaxed">
                          Serás redirigido de manera segura a la pasarela de Mercado Pago para procesar tu pago con tarjetas locales, PSE, o transferencias locales. 
                        </p>

                        <div className="p-3 bg-[#009EE3]/5 border border-[#009EE3]/20 rounded-xs text-[11px] text-[#005c84]">
                          <strong>Detalles de envío registrados:</strong> {address}, {city} (CP {postalCode}). Titular: {fullname} (DNI: {dni})
                        </div>
                      </div>
                    )}

                    {paymentMethod === "paypal" && (
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                          <span className="font-sans text-[10px] font-bold tracking-wider text-[#003087] uppercase">
                            PayPal Express Checkout
                          </span>
                          <span className="bg-[#003087]/10 text-[#003087] text-[9px] font-bold px-2 py-0.5 uppercase tracking-wide">
                            Global
                          </span>
                        </div>

                        <p className="font-sans text-xs text-muted-gray leading-relaxed">
                          Completa tu orden de forma segura utilizando tu cuenta de PayPal o tu tarjeta de crédito internacional asociada.
                        </p>

                        {/* Traditional styled buttons */}
                        <div className="flex flex-col gap-2 my-2 select-none pointer-events-none opacity-80">
                          <div className="bg-[#FFC439] hover:bg-[#F2BA30] text-[#003087] font-black text-center py-2 text-xs italic rounded-full shadow-xs flex items-center justify-center gap-1.5 cursor-pointer">
                            Pay<span className="text-[#0079C1]">Pal</span>
                          </div>
                          <div className="bg-[#2C2E2F] text-white font-bold text-center py-2 text-xs rounded-full shadow-xs flex items-center justify-center gap-1.5 cursor-pointer">
                            Tarjeta de Débito o Crédito
                          </div>
                        </div>
                      </div>
                    )}

                    {paymentError && (
                      <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xs flex items-center gap-2">
                        <AlertCircle size={14} className="shrink-0" />
                        <span>{paymentError}</span>
                      </div>
                    )}

                    {/* Submit / Action Buttons */}
                    <div className="mt-6 flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        onClick={() => setStep("shipping")}
                        className="w-full sm:w-1/3 bg-white hover:bg-[#f5f3f3] text-charcoal border border-[#c4c7c7] font-sans text-xs font-semibold tracking-widest uppercase h-12 transition-all cursor-pointer rounded-xs"
                      >
                        Atrás
                      </button>

                      <button
                        type="submit"
                        disabled={isProcessing}
                        className={`w-full sm:w-2/3 text-cream font-sans text-xs font-semibold tracking-widest uppercase h-12 flex items-center justify-center gap-2 transition-all cursor-pointer rounded-xs shadow-md ${
                          paymentMethod === "mercadopago" 
                            ? "bg-[#009EE3] hover:bg-[#0089c4]" 
                            : paymentMethod === "paypal" 
                            ? "bg-[#003087] hover:bg-[#002466]" 
                            : "bg-charcoal hover:bg-muted-gray"
                        } ${isProcessing ? "opacity-75 cursor-not-allowed" : ""}`}
                      >
                        {isProcessing ? (
                          <div className="flex items-center gap-2">
                            <span className="w-4 h-4 border-2 border-cream/30 border-t-cream rounded-full animate-spin" />
                            Procesando Pago...
                          </div>
                        ) : (
                          <>
                            <Check size={14} />
                            {paymentMethod === "stripe" ? `Pagar ${formatPrice(subtotal)}` : `Proceder al Pago • ${formatPrice(subtotal)}`}
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>

            {/* Right side: Elegant Order Summary sidebar */}
            <div className="w-full lg:w-[380px] p-6 md:p-8 bg-[#f5f3f3] flex flex-col justify-between h-full">
              <div>
                <h3 className="font-serif text-lg italic text-charcoal border-b border-[#c4c7c7]/60 pb-3 mb-6">
                  Resumen de Compra
                </h3>

                {/* Items list */}
                <div className="flex flex-col gap-4 overflow-y-auto max-h-[220px] lg:max-h-[350px] pr-2 scrollbar-thin">
                  {cart.map((item) => {
                    const price = item.product.discountPrice || item.product.price;
                    return (
                      <div key={`${item.product.id}-${item.selectedSize}`} className="flex gap-3 text-xs">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          width="48"
                          height="64"
                          className="w-12 aspect-[3/4] bg-white object-cover border border-[#c4c7c7]/50"
                        />
                        <div className="flex-grow flex flex-col justify-between py-0.5">
                          <div>
                            <div className="flex justify-between font-medium text-charcoal">
                              <span className="font-serif italic">{item.product.name}</span>
                              <span className="font-sans font-semibold">{formatPrice(price * item.quantity)}</span>
                            </div>
                            <span className="text-[9px] uppercase tracking-wider text-muted-gray block mt-0.5">
                              Talla: {item.selectedSize} {item.selectedColor ? `• Color: ${item.selectedColor}` : ""}
                            </span>
                          </div>
                          <span className="text-[10px] text-muted-gray">Cant: {item.quantity}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Fee and breakdown summary */}
              <div className="border-t border-[#c4c7c7] pt-5 mt-6 flex flex-col gap-3">
                <div className="flex justify-between text-xs text-muted-gray font-sans tracking-wide">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                
                <div className="flex justify-between text-xs text-muted-gray font-sans tracking-wide">
                  <span>Envío Prioritario</span>
                  <span className="text-[#0f8a5f] font-semibold uppercase tracking-wider text-[10px]">Cortés</span>
                </div>

                <div className="editorial-line w-full my-1.5" />

                <div className="flex justify-between text-base font-bold text-charcoal font-sans">
                  <span>Total Neto</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                {/* Secure purchase footer badges */}
                <div className="mt-6 flex items-center justify-center gap-4 text-[9px] text-muted-gray uppercase font-semibold tracking-wider">
                  <div className="flex items-center gap-1">
                    <Check size={10} className="text-[#0f8a5f]" />
                    <span>Garantía de Devolución</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Lock size={10} className="text-[#0f8a5f]" />
                    <span>Pago Seguro</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          /* Step 3: Success Screen / Transaction Receipt */
          <div className="w-full p-8 md:p-12 flex flex-col items-center justify-center text-center bg-[#fbf9f8] animate-fade-in max-h-[85vh] overflow-y-auto">
            <span className="p-4 bg-[#0f8a5f]/15 text-[#0f8a5f] rounded-full mb-6">
              <Sparkles size={36} />
            </span>

            <h3 className="font-serif text-2xl italic text-charcoal mb-2">
              ¡Transacción Aprobada Exclusivamente!
            </h3>
            
            <p className="font-sans text-xs text-muted-gray max-w-md leading-relaxed">
              Estimado/a <strong>{fullname}</strong>, tu pedido de archivo ha sido registrado con éxito. Hemos procesado el pago de manera segura a través de <strong>{paymentMethod.toUpperCase()}</strong>.
            </p>

            {/* Simulated Transaction Ticket */}
            <div className="my-8 p-6 bg-white border border-[#c4c7c7] w-full max-w-lg text-left shadow-xs relative">
              {/* Receipt Border accents */}
              <div className="absolute top-0 inset-x-0 h-1 bg-charcoal" />
              
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#c4c7c7]/50">
                <div>
                  <span className="font-serif font-bold text-sm tracking-widest text-charcoal uppercase block">
                    KeVICIO.store
                  </span>
                  <span className="font-mono text-[9px] text-muted-gray uppercase">
                    REGISTRO DE ADQUISICIÓN DE LUJO
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-sans text-[9px] text-muted-gray uppercase block">Referencia</span>
                  <span className="font-sans text-xs font-bold text-charcoal">{orderId}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 text-xs text-charcoal">
                <div className="flex justify-between">
                  <span className="text-muted-gray">Fecha de Transacción:</span>
                  <span className="font-semibold">{new Date().toLocaleDateString("es-ES", { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-gray">Cliente Registrado:</span>
                  <span className="font-semibold">{fullname} ({email})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-gray">Dirección de Envío:</span>
                  <span className="font-semibold text-right max-w-[250px] truncate">{address}, {city}, CP {postalCode}, {country}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-gray">Método de Liquidación:</span>
                  <span className="font-semibold uppercase">{paymentMethod} ({isSimulated ? "Modo Prueba" : "Producción"})</span>
                </div>
                
                <div className="editorial-line my-3" />
                
                <div className="font-sans text-[10px] font-bold text-muted-gray uppercase mb-1">
                  PRENDAS SELECCIONADAS:
                </div>
                
                {cart.map((item) => {
                  const price = item.product.discountPrice || item.product.price;
                  return (
                    <div key={`${item.product.id}-${item.selectedSize}`} className="flex justify-between text-[11px] font-mono">
                      <span>{item.product.name} ({item.selectedSize}) x{item.quantity}</span>
                      <span>{formatPrice(price * item.quantity)}</span>
                    </div>
                  );
                })}

                <div className="editorial-line my-3" />

                <div className="flex justify-between font-sans text-sm font-bold text-charcoal">
                  <span>TOTAL TRANSFERIDO:</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
              </div>

              {/* Stock update feedback */}
              <div className="mt-5 p-2.5 bg-[#0f8a5f]/5 border border-[#0f8a5f]/20 rounded-xs flex items-center gap-2 text-[#085137] text-[10px] font-medium uppercase tracking-wider">
                <Check size={12} />
                <span>Stock de Variantes y Inventario actualizado automáticamente en el sistema</span>
              </div>
            </div>

            <p className="font-sans text-xs text-muted-gray leading-relaxed max-w-sm mb-8">
              Hemos enviado una copia del recibo y del ticket de tracking prioritario a <strong>{email}</strong>. Muchas gracias por su preferencia.
            </p>

            <button
              onClick={() => {
                onClearCart();
                setStep("shipping");
                onClose();
              }}
              className="w-full max-w-xs bg-charcoal text-cream font-sans text-xs font-semibold tracking-widest uppercase h-12 hover:bg-muted-gray transition-colors cursor-pointer rounded-xs"
            >
              Continuar Explorando
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
