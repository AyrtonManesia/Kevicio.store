import React, { useState, useRef } from "react";
import { Upload, X, Check, AlertCircle, Image as ImageIcon } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ImageUploaderProps {
  id: string;
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
  label?: string;
}

// Client-side canvas compression function
function compressImage(file: File, maxDimension: number, quality: number = 0.85): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("No se pudo obtener el contexto del canvas"));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        
        // Output as jpeg for optimal size and compatibility
        const base64 = canvas.toDataURL("image/jpeg", quality);
        resolve(base64);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ id, images, onChange, maxImages, label }) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const validateFile = (file: File): boolean => {
    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setErrorMessage("Formato no válido. Utilice JPG, JPEG, PNG o WebP.");
      return false;
    }
    // Max size: 10 MB
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("La imagen supera el límite de tamaño de 10 MB.");
      return false;
    }
    return true;
  };

  const processAndUploadFile = async (file: File) => {
    if (maxImages && images.length >= maxImages && maxImages > 1) {
      setErrorMessage(`Límite de imágenes alcanzado (máx. ${maxImages})`);
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      // 1. Automatically compress large images in client-side to save bandwidth and storage
      // Main High-Quality Optimized Version (max width/height 1200px)
      const mainBase64 = await compressImage(file, 1200, 0.85);
      
      // Secondary Thumbnail Optimized Version (max width/height 400px)
      const thumbBase64 = await compressImage(file, 400, 0.75);

      // 2. Perform native upload to server using XMLHttpRequest to track accurate progress
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/upload", true);
      xhr.setRequestHeader("Content-Type", "application/json");

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const progressPercent = Math.round((e.loaded / e.total) * 100);
          setUploadProgress(progressPercent);
        }
      };

      const uploadPromise = new Promise<{ url: string; thumbUrl: string }>((resolve, reject) => {
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const res = JSON.parse(xhr.responseText);
              resolve(res);
            } catch (err) {
              reject(new Error("Error al analizar la respuesta del servidor."));
            }
          } else {
            reject(new Error(`Error del servidor: Código ${xhr.status}`));
          }
        };
        xhr.onerror = () => {
          reject(new Error("Error de red. Asegúrese de que el servidor esté encendido."));
        };
      });

      xhr.send(JSON.stringify({
        filename: file.name,
        fileData: mainBase64,
        fileDataThumb: thumbBase64
      }));

      const response = await uploadPromise;

      // Add the main saved URL to the product images array or replace if maxImages is 1
      if (maxImages === 1) {
        onChange([response.url]);
      } else {
        onChange([...images, response.url]);
      }
      setSuccessMessage("¡Imagen cargada y optimizada con éxito!");
      setTimeout(() => setSuccessMessage(null), 3000);

    } catch (err: any) {
      console.error("[Upload error]:", err);
      setErrorMessage(err.message || "Error al subir la imagen.");
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        await processAndUploadFile(file);
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        await processAndUploadFile(file);
      }
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const removeImage = (indexToRemove: number) => {
    const updated = images.filter((_, idx) => idx !== indexToRemove);
    onChange(updated);
  };

  return (
    <div id={id} className="flex flex-col gap-3.5">
      {/* Drop Zone Area */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={handleButtonClick}
        className={`relative border-2 border-dashed rounded-[18px] p-6 text-center cursor-pointer flex flex-col items-center justify-center gap-3 transition-all duration-300 min-h-[160px] ${
          isDragActive
            ? "border-brand-pink bg-brand-pink-light/20 scale-[0.99] shadow-inner"
            : "border-[#c4c7c7] hover:border-brand-pink hover:bg-brand-pink-light/10"
        } ${isUploading ? "pointer-events-none opacity-85" : ""}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
          disabled={isUploading}
        />

        {isUploading ? (
          <div className="flex flex-col items-center gap-3 w-full max-w-xs">
            <div className="relative w-12 h-12 flex items-center justify-center">
              <span className="absolute inset-0 border-4 border-brand-pink-light rounded-full" />
              <span className="absolute inset-0 border-4 border-brand-pink border-t-transparent rounded-full animate-spin" />
              <span className="text-[10px] font-bold text-brand-pink">{uploadProgress}%</span>
            </div>
            <div className="w-full bg-cream rounded-full h-1.5 overflow-hidden border border-[#c4c7c7]/30">
              <motion.div
                className="bg-brand-pink h-full"
                initial={{ width: 0 }}
                animate={{ width: `${uploadProgress}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
            <span className="font-sans text-[10px] font-bold tracking-wider text-muted-gray uppercase">
              Optimizando y subiendo...
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-brand-pink-light/30 flex items-center justify-center text-brand-pink">
              <Upload size={18} />
            </div>
            <div>
              <p className="font-sans text-xs font-semibold text-charcoal">
                Arrastra y suelta tu imagen aquí, o <span className="text-brand-pink underline">haz clic para explorar</span>
              </p>
              <p className="font-sans text-[10px] text-muted-gray mt-1">
                Soporta JPG, JPEG, PNG y WebP (Máx. 10MB)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Notifications / Alerts */}
      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 p-2.5 rounded-md text-xs font-medium"
          >
            <AlertCircle size={14} className="shrink-0" />
            <span>{errorMessage}</span>
            <button
              onClick={() => setErrorMessage(null)}
              className="ml-auto hover:text-red-900 cursor-pointer"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}

        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 p-2.5 rounded-md text-xs font-medium"
          >
            <Check size={14} className="shrink-0" />
            <span>{successMessage}</span>
            <button
              onClick={() => setSuccessMessage(null)}
              className="ml-auto hover:text-emerald-900 cursor-pointer"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Previews / Gallery */}
      {images.length > 0 && (
        <div className="mt-1">
          <label className="font-sans text-[10px] font-bold tracking-widest text-charcoal uppercase block mb-2">
            {label || "Imágenes de Producto"} ({images.length})
          </label>
          <div className="grid grid-cols-4 gap-2.5">
            {images.map((url, idx) => (
              <div
                key={url + idx}
                className="relative aspect-[3/4] rounded-lg overflow-hidden border border-[#c4c7c7]/50 group bg-white shadow-xs hover:border-brand-pink transition-all"
              >
                {/* Product Image */}
                <img
                  src={url}
                  alt={`Pre-visualización ${idx + 1}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />

                {/* Primary / Secondary Badge */}
                {maxImages !== 1 && (
                  <span className="absolute top-1.5 left-1.5 bg-charcoal/80 text-cream text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-xs select-none">
                    {idx === 0 ? "Principal" : idx === 1 ? "Hover" : `Img ${idx + 1}`}
                  </span>
                )}

                {/* Action Buttons Overlay */}
                <div className="absolute inset-0 bg-charcoal/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="w-7 h-7 bg-white text-red-500 hover:bg-red-50 rounded-full flex items-center justify-center cursor-pointer shadow-sm"
                    title="Eliminar Imagen"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
