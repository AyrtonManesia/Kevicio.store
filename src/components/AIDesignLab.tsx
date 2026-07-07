import { useState, useEffect } from "react";
import { Sparkles, Image as ImageIcon, Video, Download, RotateCw, Play, Pause, RefreshCw, AlertCircle } from "lucide-react";
import { GenerationResult } from "../types";

export default function AIDesignLab() {
  const [prompt, setPrompt] = useState("Una modelo posando en un estudio brutalista de concreto, vistiendo un abrigo de lana italiana gris marengo, estilo editorial minimalista de alta costura.");
  const [size, setSize] = useState("1K");
  const [aspectRatio, setAspectRatio] = useState("4:3");
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  
  const [currentImage, setCurrentImage] = useState<string>("");
  const [currentVideo, setCurrentVideo] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState("");
  
  // Polling states for video
  const [videoOpName, setVideoOpName] = useState("");
  const [videoProgressMsg, setVideoProgressMsg] = useState("");
  
  // Local history
  const [history, setHistory] = useState<GenerationResult[]>([
    {
      prompt: "Silueta sastrera arquitectónica en lino beige sobre fondo minimalista.",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAW1ar8ehVWxwkxARsxJ6RCaF9a2qLH74IFVZLeft7jB_RzlXNGHhUz5LNmIvawVcT8GRjwZ0BBHxjbiVkX_phM1uwpYzizcwphCnTWiTfUYGfw8RF9W9XBT98o6rH7q6qJa5w7VS2Gg5buW_jilvW15lS1Z2JmObu0OI-viVKRORtZZisVbwGFs3PBcVx6Trdl9Ke3AcOBJxe2q2Kq__qMIk1xCNO_bzwOKeZsYmplytwiY1mj7IfVbV8uPcuV6ILoXxpmf_BwFtYO",
      timestamp: "Historial de Archivo"
    }
  ]);

  // Handle image generation
  const handleGenerateImage = async () => {
    if (!prompt.trim()) return;
    setIsGeneratingImage(true);
    setCurrentImage("");
    setCurrentVideo("");
    setErrorMsg("");
    setVideoProgressMsg("");

    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, size, aspectRatio })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Error al conectar con la IA de imagen.");
      }

      if (data.imageUrl) {
        setCurrentImage(data.imageUrl);
        setHistory(prev => [
          {
            prompt,
            imageUrl: data.imageUrl,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          },
          ...prev
        ]);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "No se pudo generar la imagen de alta costura.");
    } finally {
      setIsGeneratingImage(false);
    }
  };

  // Handle video generation trigger
  const handleGenerateVideo = async () => {
    if (!currentImage) return;
    setIsGeneratingVideo(true);
    setCurrentVideo("");
    setErrorMsg("");
    setVideoProgressMsg("Iniciando motor de renderizado Veo 3.1...");

    try {
      // Step 1: Start video creation
      const res = await fetch("/api/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `Animate this high-end fashion garment. A slow-motion, highly fluid and elegant camera pan of the editorial look: ${prompt}`,
          imageBase64: currentImage,
          aspectRatio: aspectRatio === "16:9" ? "16:9" : "9:16"
        })
      });

      const startData = await res.json();
      if (!res.ok) {
        throw new Error(startData.error || "No se pudo iniciar el render de video.");
      }

      const opName = startData.operationName;
      setVideoOpName(opName);
      setVideoProgressMsg("Procesando fotogramas clave... (Esto puede tomar un par de minutos)");

      // Step 2: Poll status
      pollVideoStatus(opName);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Error al iniciar el video.");
      setIsGeneratingVideo(false);
    }
  };

  // Polling loop for video operations
  const pollVideoStatus = async (opName: string) => {
    let attempts = 0;
    const maxAttempts = 30; // 30 attempts * 8s = ~4 minutes maximum
    
    const interval = setInterval(async () => {
      attempts++;
      setVideoProgressMsg(`Esculpiendo movimiento de prendas de archivo... (Intento ${attempts})`);

      try {
        const res = await fetch("/api/video-status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ operationName: opName })
        });

        const statusData = await res.json();
        
        if (!res.ok) {
          clearInterval(interval);
          throw new Error(statusData.error || "Error al verificar el estado.");
        }

        if (statusData.done) {
          clearInterval(interval);
          setVideoProgressMsg("Descargando archivo comprimido final...");
          downloadVideo(opName);
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
          setErrorMsg("Tiempo de espera agotado. El servidor está demorando demasiado. Intente nuevamente.");
          setIsGeneratingVideo(false);
        }
      } catch (err: any) {
        clearInterval(interval);
        setErrorMsg(err.message || "Fallo en el bucle de verificación de video.");
        setIsGeneratingVideo(false);
      }
    }, 8000);
  };

  // Step 3: Fetch finished video binary
  const downloadVideo = async (opName: string) => {
    try {
      const res = await fetch("/api/video-download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operationName: opName })
      });

      if (!res.ok) {
        throw new Error("No se pudo obtener el video binario final.");
      }

      const blob = await res.blob();
      const localVideoUrl = URL.createObjectURL(blob);
      setCurrentVideo(localVideoUrl);
      
      // Update history with the video too
      setHistory(prev => prev.map((item, idx) => {
        if (idx === 0) {
          return { ...item, videoUrl: localVideoUrl };
        }
        return item;
      }));
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Error al descargar el video.");
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  const PRESETS = [
    "Modelo con cárdigan grueso de lana virgen caminando en una calle húmeda de Londres.",
    "Buzo de algodón pesado con corte boxy estructurado en fondo de estudio de concreto.",
    "Gabardina clásica atada a la cintura, silueta minimalista, luz de tarde en París."
  ];

  return (
    <div className="w-full bg-cream text-charcoal border-y border-[#c4c7c7] py-16 px-5 md:px-16" id="ai-lab">
      <div className="mx-auto max-w-[1440px]">
        {/* Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="font-sans text-[10px] tracking-[0.25em] font-semibold text-muted-gray uppercase block mb-1">
              Co-Creación Inteligente
            </span>
            <h2 className="font-serif text-3xl md:text-4xl text-charcoal italic leading-tight">
              Diseño de Archivo IA
            </h2>
            <p className="font-sans text-xs text-muted-gray max-w-lg mt-2">
              Utiliza el motor avanzado <strong className="text-charcoal">Gemini 3 Pro</strong> y <strong className="text-charcoal">Veo 3.1</strong> para idear fotos editoriales de moda y darles vida en video de alta costura.
            </p>
          </div>
          
          <div className="flex items-center gap-2 p-2 bg-[#f5f3f3] border border-[#c4c7c7]/60 text-charcoal font-mono text-[10px] tracking-widest uppercase">
            <Sparkles size={12} className="text-[#ba1a1a] animate-pulse" />
            KeVICIO Lab Online
          </div>
        </div>

        {/* Workspace grid */}
        <div className="grid md:grid-cols-12 gap-8 md:gap-12 items-start">
          {/* Column 1: Config (Col Span 5) */}
          <div className="md:col-span-5 flex flex-col gap-5 bg-[#f5f3f3] p-6 md:p-8 border border-[#c4c7c7]/80">
            <h3 className="font-sans text-xs font-bold tracking-widest text-charcoal uppercase border-b border-[#c4c7c7] pb-3 mb-1">
              Consola de Diseño Editorial
            </h3>

            {/* Prompt text area */}
            <div className="flex flex-col gap-2">
              <label className="font-sans text-[11px] font-semibold tracking-wider text-charcoal uppercase">
                Instrucciones Creativas (Prompt)
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={4}
                className="w-full bg-cream border border-[#c4c7c7] p-3 text-xs font-sans placeholder:text-muted-gray focus:outline-none focus:border-charcoal transition-colors leading-relaxed"
                placeholder="Escribe tu visión de moda..."
              />
            </div>

            {/* Presets */}
            <div className="flex flex-col gap-1.5">
              <span className="font-sans text-[10px] text-muted-gray tracking-wider uppercase">
                Plantillas sugeridas:
              </span>
              <div className="flex flex-col gap-1">
                {PRESETS.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => setPrompt(p)}
                    className="text-left font-sans text-[11px] text-muted-gray hover:text-charcoal transition-colors truncate"
                  >
                    • "{p}"
                  </button>
                ))}
              </div>
            </div>

            {/* Resolution/Size Choice */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="font-sans text-[10px] font-bold tracking-widest text-charcoal uppercase">
                  Resolución IA
                </label>
                <div className="flex border border-[#c4c7c7] h-10 bg-cream rounded-md overflow-hidden">
                  {["1K", "2K", "4K"].map((resOption) => (
                    <button
                      key={resOption}
                      onClick={() => setSize(resOption)}
                      className={`flex-1 font-sans text-xs font-semibold ${
                        size === resOption ? "bg-brand-pink text-white" : "text-charcoal hover:bg-brand-pink-light/30 hover:text-brand-pink"
                      } transition-colors cursor-pointer`}
                    >
                      {resOption}
                    </button>
                  ))}
                </div>
              </div>

              {/* Aspect Ratio */}
              <div className="flex flex-col gap-2">
                <label className="font-sans text-[10px] font-bold tracking-widest text-charcoal uppercase">
                  Proporción
                </label>
                <div className="flex border border-[#c4c7c7] h-10 bg-cream rounded-md overflow-hidden">
                  {["1:1", "4:3", "16:9"].map((ratioOption) => (
                    <button
                      key={ratioOption}
                      onClick={() => setAspectRatio(ratioOption)}
                      className={`flex-1 font-sans text-xs font-semibold ${
                        aspectRatio === ratioOption ? "bg-brand-pink text-white" : "text-charcoal hover:bg-brand-pink-light/30 hover:text-brand-pink"
                      } transition-colors cursor-pointer`}
                    >
                      {ratioOption}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Action generate button */}
            <button
              onClick={handleGenerateImage}
              disabled={isGeneratingImage || !prompt.trim()}
              className="mt-4 w-full bg-brand-pink text-white hover:bg-brand-pink-hover font-sans text-xs font-semibold tracking-widest uppercase h-12 flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed shadow-md rounded-[18px]"
            >
              {isGeneratingImage ? (
                <>
                  <RotateCw size={14} className="animate-spin" />
                  Tejiendo Silueta...
                </>
              ) : (
                <>
                  <Sparkles size={14} />
                  Generar Look Editorial
                </>
              )}
            </button>

            {/* Errors display */}
            {errorMsg && (
              <div className="flex gap-2.5 items-start p-3 bg-[#ba1a1a]/5 border border-[#ba1a1a]/30 text-[#ba1a1a] text-xs font-sans mt-2">
                <AlertCircle size={15} className="flex-shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Column 2: Result Visualizer (Col Span 7) */}
          <div className="md:col-span-7 flex flex-col gap-5">
            <div className="aspect-[4/3] w-full bg-[#f5f3f3] border border-[#c4c7c7] overflow-hidden relative flex flex-col items-center justify-center">
              {/* If generating image */}
              {isGeneratingImage && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-cream/90 text-charcoal p-6 text-center z-10">
                  <div className="relative mb-4 flex items-center justify-center">
                    <span className="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-charcoal/20 opacity-75"></span>
                    <ImageIcon size={32} className="text-charcoal relative" />
                  </div>
                  <h4 className="font-serif italic text-base">Esculpiendo hilos conceptuales...</h4>
                  <p className="font-sans text-[11px] text-muted-gray mt-1 max-w-[240px]">
                    Nuestra IA está calculando la volumetría de la prenda y adaptándola a las luces de estudio.
                  </p>
                </div>
              )}

              {/* If generating video */}
              {isGeneratingVideo && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-cream/95 text-charcoal p-6 text-center z-10 border-2 border-charcoal">
                  <div className="relative mb-4 flex items-center justify-center">
                    <span className="animate-spin h-8 w-8 border-2 border-charcoal border-t-transparent rounded-full mb-1"></span>
                  </div>
                  <h4 className="font-serif italic text-base">Generando Movimiento de Prenda</h4>
                  <p className="font-sans text-xs text-charcoal font-semibold mt-1 tracking-wider uppercase animate-pulse">
                    {videoProgressMsg}
                  </p>
                  <p className="font-sans text-[10px] text-muted-gray mt-2 max-w-[280px]">
                    El motor Veo 3.1 simula la caída y pliegues de la tela en cámara lenta de herencia de 120 FPS.
                  </p>
                </div>
              )}

              {/* Default visual when nothing generated yet */}
              {!currentImage && !currentVideo && !isGeneratingImage && (
                <div className="flex flex-col items-center justify-center p-8 text-center text-muted-gray">
                  <ImageIcon size={44} strokeWidth={1} className="mb-4" />
                  <p className="font-serif text-base italic text-charcoal">Visor de Co-Creación Vacío</p>
                  <p className="font-sans text-xs text-muted-gray mt-1 max-w-sm">
                    Modifica el prompt a la izquierda y presiona "Generar Look Editorial" para iniciar el renderizado.
                  </p>
                </div>
              )}

              {/* Display Image */}
              {currentImage && !currentVideo && !isGeneratingImage && (
                <div className="w-full h-full relative">
                  <img
                    src={currentImage}
                    alt="AI Generated"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    width="500"
                    height="667"
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Image control bar overlay */}
                  <div className="absolute bottom-4 left-4 right-4 flex gap-2">
                    <button
                      onClick={handleGenerateVideo}
                      disabled={isGeneratingVideo}
                      className="flex-1 bg-brand-pink text-white font-sans text-[10px] font-bold tracking-wider uppercase py-2.5 px-3 flex items-center justify-center gap-2 hover:bg-brand-pink-hover transition-all cursor-pointer shadow-md rounded-[12px]"
                    >
                      <Video size={13} />
                      Animar en Video (Veo)
                    </button>
                    
                    <a
                      href={currentImage}
                      download="lookbook-keticio-ai.png"
                      className="p-2.5 bg-cream text-charcoal border border-[#c4c7c7] hover:bg-brand-pink-light/30 hover:border-brand-pink hover:text-brand-pink transition-colors cursor-pointer shadow-md rounded-[12px] flex items-center justify-center"
                      title="Descargar Foto"
                    >
                      <Download size={14} />
                    </a>
                  </div>
                </div>
              )}

              {/* Display Video */}
              {currentVideo && !isGeneratingVideo && (
                <div className="w-full h-full relative">
                  <video
                    src={currentVideo}
                    controls
                    autoPlay
                    loop
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Download button for video overlay */}
                  <div className="absolute bottom-4 right-4 z-10">
                    <a
                      href={currentVideo}
                      download="lookbook-keticio-ai.mp4"
                      className="flex items-center gap-2 bg-cream/90 backdrop-blur-xs text-charcoal hover:text-brand-pink px-3 py-2 border border-[#c4c7c7] hover:border-brand-pink font-sans text-[10px] font-bold tracking-widest uppercase transition-colors cursor-pointer shadow-md rounded-[12px]"
                    >
                      <Download size={12} />
                      Guardar Video (MP4)
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Local History Row */}
            <div className="flex flex-col gap-3">
              <span className="font-sans text-[10px] font-bold tracking-widest text-charcoal uppercase">
                Historial de Sesión de Lookbook
              </span>
              <div className="grid grid-cols-4 gap-3">
                {history.map((hist, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      if (hist.imageUrl) setCurrentImage(hist.imageUrl);
                      if (hist.videoUrl) setCurrentVideo(hist.videoUrl);
                    }}
                    className="aspect-[3/4] border border-[#c4c7c7]/60 overflow-hidden relative cursor-pointer bg-white group hover:border-brand-pink rounded-[12px] transition-all"
                  >
                    <img
                      src={hist.imageUrl}
                      alt={hist.prompt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      width="120"
                      height="160"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-1 text-center">
                      <span className="font-sans text-[8px] text-cream tracking-wide uppercase line-clamp-3">
                        {hist.prompt}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
