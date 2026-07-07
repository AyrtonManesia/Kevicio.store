import React from "react";

interface BrandLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  light?: boolean;
  align?: "center" | "left";
}

export default function BrandLogo({ className = "", size = "md", light = false, align = "center" }: BrandLogoProps) {
  // Sizing definitions for high-fidelity typographic layout
  const sizeClasses = {
    sm: {
      container: "flex flex-col",
      kevicio: "text-lg md:text-xl font-black leading-none tracking-normal",
      store: "text-[10px] -mt-1.5"
    },
    md: {
      container: "flex flex-col",
      kevicio: "text-2xl md:text-3xl font-black leading-none tracking-normal",
      store: "text-[14px] -mt-2"
    },
    lg: {
      container: "flex flex-col",
      kevicio: "text-3xl md:text-4xl font-black leading-none tracking-normal",
      store: "text-[18px] -mt-2.5"
    },
    xl: {
      container: "flex flex-col",
      kevicio: "text-4xl md:text-5xl lg:text-6xl font-black leading-none tracking-normal",
      store: "text-[22px] md:text-[26px] -mt-4"
    }
  };

  const selectedSize = sizeClasses[size];
  const colorClass = light ? "text-white" : "text-brand-pink";
  const alignmentClass = align === "left" ? "items-start text-left" : "items-center text-center";

  return (
    <div className={`${selectedSize.container} ${alignmentClass} font-normal select-none ${className}`}>
      {/* "Kevicio" in elegant high-contrast Playfair Display Serif */}
      <span 
        className={`${colorClass} ${selectedSize.kevicio}`} 
        style={{ 
          fontFamily: "'Playfair Display', 'Libre Caslon Text', Georgia, serif", 
          fontWeight: 900,
          letterSpacing: "-0.01em"
        }}
      >
        Kevicio
      </span>
      {/* "Store" in beautiful cursive Alex Brush script, styled as in the user's attachment */}
      <span 
        className={`${colorClass} ${selectedSize.store} inline-block select-none`}
        style={{ 
          fontFamily: "'Alex Brush', 'Satisfy', cursive",
          fontWeight: 400
        }}
      >
        Store
      </span>
    </div>
  );
}
