import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, GenerateVideosOperation } from "@google/genai";
import dotenv from "dotenv";
import Stripe from "stripe";
import fs from "fs";

dotenv.config();

// Workaround for __dirname in ES Modules (for tsx) and CommonJS (compiled cjs)
let currentDir = "";
try {
  const __filename = fileURLToPath(import.meta.url);
  currentDir = path.dirname(__filename);
} catch (e) {
  currentDir = __dirname || path.resolve();
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  // Manual Security Headers (Helmet replacement to avoid extra dependency)
  app.use((req, res, next) => {
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    // Ensure Google GenAI / Unsplash images load properly by adjusting CSP
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self' https:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: https: blob:; media-src 'self' data: https: blob:; connect-src 'self' https:; font-src 'self' https: data:;"
    );
    next();
  });

  // Ensure uploads folder exists in workspace root
  const uploadsDir = path.join(process.cwd(), "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Serve uploaded images statically
  app.use("/uploads", express.static(uploadsDir));

  // Middleware for parsing JSON and URL-encoded bodies
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // API Route: Native Image Upload
  app.post("/api/upload", async (req, res) => {
    try {
      const { filename, fileData, fileDataThumb } = req.body;
      if (!fileData) {
        return res.status(400).json({ error: "No se proporcionó ningún archivo." });
      }

      // Extract file format from base64 or filename
      const match = fileData.match(/^data:image\/([a-zA-Z+]+);base64,/);
      const ext = match ? `.${match[1] === "jpeg" ? "jpg" : match[1]}` : path.extname(filename) || ".jpg";
      const cleanBase64 = fileData.replace(/^data:image\/[a-zA-Z+]+;base64,/, "");
      const buffer = Buffer.from(cleanBase64, "base64");

      const uniqueId = `${Date.now()}_${Math.floor(Math.random() * 100000)}`;
      const uniqueName = `product_${uniqueId}${ext}`;
      const filePath = path.join(uploadsDir, uniqueName);

      fs.writeFileSync(filePath, buffer);
      console.log(`[Upload API] Saved main file to ${filePath}`);

      let thumbUrl = `/uploads/${uniqueName}`; // Fallback to main URL if no thumb sent
      if (fileDataThumb) {
        const cleanBase64Thumb = fileDataThumb.replace(/^data:image\/[a-zA-Z+]+;base64,/, "");
        const bufferThumb = Buffer.from(cleanBase64Thumb, "base64");
        const thumbName = `product_${uniqueId}_thumb${ext}`;
        const filePathThumb = path.join(uploadsDir, thumbName);
        fs.writeFileSync(filePathThumb, bufferThumb);
        console.log(`[Upload API] Saved thumbnail file to ${filePathThumb}`);
        thumbUrl = `/uploads/${thumbName}`;
      }

      res.json({
        url: `/uploads/${uniqueName}`,
        thumbUrl: thumbUrl
      });
    } catch (err: any) {
      console.error("[Upload API Error]:", err);
      res.status(500).json({ error: err.message || "Error al subir la imagen" });
    }
  });

  // Initialize GoogleGenAI SDK
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API Route: Generate high-quality image using gemini-3-pro-image-preview
  app.post("/api/generate-image", async (req, res) => {
    try {
      const { prompt, size = "1K", aspectRatio = "1:1" } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "El prompt es obligatorio" });
      }

      console.log(`[AI Lab] Generating image. Model: gemini-3-pro-image-preview. Prompt: "${prompt}", Size: ${size}, Aspect Ratio: ${aspectRatio}`);

      // Call generateContent with gemini-3-pro-image-preview
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
          parts: [{ text: prompt }]
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio,
            imageSize: size, // '1K', '2K', or '4K'
          }
        }
      });

      // Extract image data
      let base64Image = null;
      let textOutput = "";

      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            base64Image = part.inlineData.data;
          } else if (part.text) {
            textOutput += part.text;
          }
        }
      }

      if (base64Image) {
        return res.json({ 
          imageUrl: `data:image/png;base64,${base64Image}`, 
          text: textOutput 
        });
      } else {
        return res.status(500).json({ 
          error: "No se generó ninguna imagen. Intenta con un prompt diferente o verifica tu configuración." 
        });
      }
    } catch (err: any) {
      console.error("[AI Lab Error] Image generation failed:", err);
      res.status(500).json({ error: err.message || "Error al generar la imagen" });
    }
  });

  // API Route 1: Initiate video generation with veo-3.1-fast-generate-preview
  app.post("/api/generate-video", async (req, res) => {
    try {
      const { prompt, imageBase64, aspectRatio = "16:9" } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ error: "La imagen de referencia es obligatoria" });
      }

      console.log(`[AI Lab] Initiating Veo video. Model: veo-3.1-fast-generate-preview. Aspect Ratio: ${aspectRatio}`);

      // Strip potential base64 prefix
      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z]+;base64,/, "");

      // Start the long running operation
      const operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt || 'Animate this high-end editorial fashion garment in a beautiful, slow-motion movement',
        image: {
          imageBytes: cleanBase64,
          mimeType: 'image/png'
        },
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: aspectRatio // '16:9' or '9:16'
        }
      });

      console.log(`[AI Lab] Veo operation started: ${operation.name}`);
      res.json({ operationName: operation.name });
    } catch (err: any) {
      console.error("[AI Lab Error] Video generation initiation failed:", err);
      res.status(500).json({ error: err.message || "Error al iniciar la generación de video" });
    }
  });

  // API Route 2: Poll video operation status
  app.post("/api/video-status", async (req, res) => {
    try {
      const { operationName } = req.body;
      if (!operationName) {
        return res.status(400).json({ error: "operationName es obligatorio" });
      }

      const op = new GenerateVideosOperation();
      op.name = operationName;

      const updated = await ai.operations.getVideosOperation({ operation: op });
      res.json({ done: updated.done, response: updated.response });
    } catch (err: any) {
      console.error("[AI Lab Error] Failed to get video status:", err);
      res.status(500).json({ error: err.message || "Error al obtener el estado del video" });
    }
  });

  // API Route 3: Proxy the completed video download to hide API key
  app.post("/api/video-download", async (req, res) => {
    try {
      const { operationName } = req.body;
      if (!operationName) {
        return res.status(400).json({ error: "operationName es obligatorio" });
      }

      const op = new GenerateVideosOperation();
      op.name = operationName;

      const updated = await ai.operations.getVideosOperation({ operation: op });
      const uri = updated.response?.generatedVideos?.[0]?.video?.uri;

      if (!uri) {
        return res.status(404).json({ error: "El video no está disponible o no ha terminado de procesarse." });
      }

      console.log(`[AI Lab] Fetching video binary from uri: ${uri}`);
      const videoRes = await fetch(uri, {
        headers: { 
          'x-goog-api-key': process.env.GEMINI_API_KEY || '' 
        },
      });

      if (!videoRes.ok) {
        return res.status(videoRes.status).json({ error: "Error al descargar el video de los servidores de Google" });
      }

      res.setHeader('Content-Type', 'video/mp4');
      const arrayBuffer = await videoRes.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      res.send(buffer);
    } catch (err: any) {
      console.error("[AI Lab Error] Video download proxy failed:", err);
      res.status(500).json({ error: err.message || "Error al descargar el video" });
    }
  });

  // Lazy initialize Stripe
  let stripeClient: Stripe | null = null;
  function getStripeClient() {
    if (!stripeClient) {
      const key = process.env.STRIPE_SECRET_KEY;
      if (!key) {
        throw new Error("STRIPE_SECRET_KEY no está configurada.");
      }
      stripeClient = new Stripe(key, {
        apiVersion: "2025-01-27.acacia" as any,
      });
    }
    return stripeClient;
  }

  // API Route: Stripe Checkout
  app.post("/api/checkout/stripe", async (req, res) => {
    try {
      const { amount, currency = "EUR", description, email } = req.body;
      
      if (!process.env.STRIPE_SECRET_KEY) {
        console.log("[Payment API] Stripe ejecutándose en MODO SIMULACIÓN.");
        return res.json({
          isSimulation: true,
          clientSecret: "pi_simulated_" + Math.random().toString(36).substring(2, 15),
          message: "Simulación de pago iniciada. Stripe está en modo sandbox/demo."
        });
      }

      const stripe = getStripeClient();
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // in cents
        currency: currency.toLowerCase(),
        receipt_email: email,
        description: description || "Compra en KeVICIO Store",
        metadata: { source: "KeVICIO Store" }
      });

      res.json({
        isSimulation: false,
        clientSecret: paymentIntent.client_secret,
        message: "Intento de pago de Stripe creado con éxito."
      });
    } catch (err: any) {
      console.error("[Stripe Error] checkout initialization failed:", err);
      res.status(500).json({ error: err.message || "Error al iniciar el pago con Stripe" });
    }
  });

  // API Route: Mercado Pago Preference Creation
  app.post("/api/checkout/mercadopago", async (req, res) => {
    try {
      const { items, payer, totalAmount } = req.body;
      
      if (!process.env.MERCADOPAGO_ACCESS_TOKEN) {
        console.log("[Payment API] Mercado Pago ejecutándose en MODO SIMULACIÓN.");
        const mockPrefId = "mp_sim_pref_" + Math.random().toString(36).substring(2, 10);
        return res.json({
          isSimulation: true,
          initPoint: `${process.env.APP_URL || "http://localhost:3000"}/?mp_simulation=true&preference_id=${mockPrefId}`,
          preferenceId: mockPrefId,
          message: "Preferencia de Mercado Pago simulada con éxito."
        });
      }

      const response = await fetch("https://api.mercadopago.com/v1/preferences", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`
        },
        body: JSON.stringify({
          items: items.map((it: any) => ({
            title: it.name,
            quantity: it.quantity,
            unit_price: Number(it.price),
            currency_id: "EUR"
          })),
          payer: {
            name: payer.name || "Cliente Invitado",
            email: payer.email,
            phone: {
              number: payer.phone || ""
            },
            address: {
              street_name: payer.address || ""
            }
          },
          back_urls: {
            success: `${process.env.APP_URL || "http://localhost:3000"}/?mp_status=success`,
            pending: `${process.env.APP_URL || "http://localhost:3000"}/?mp_status=pending`,
            failure: `${process.env.APP_URL || "http://localhost:3000"}/?mp_status=failure`
          },
          auto_return: "approved"
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(JSON.stringify(errData));
      }

      const data = await response.json();
      res.json({
        isSimulation: false,
        initPoint: data.init_point,
        preferenceId: data.id,
        message: "Preferencia de Mercado Pago creada con éxito."
      });
    } catch (err: any) {
      console.error("[Mercado Pago Error] failed:", err);
      res.status(500).json({ error: err.message || "Error al iniciar Mercado Pago" });
    }
  });

  // API Route: PayPal Checkout Order
  app.post("/api/checkout/paypal", async (req, res) => {
    try {
      const { amount, currency = "EUR" } = req.body;

      if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
        console.log("[Payment API] PayPal ejecutándose en MODO SIMULACIÓN.");
        return res.json({
          isSimulation: true,
          orderId: "pp_sim_order_" + Math.random().toString(36).substring(2, 15),
          message: "Orden de PayPal simulada con éxito."
        });
      }

      const authResponse = await fetch("https://api-m.sandbox.paypal.com/v1/oauth2/token", {
        method: "POST",
        headers: {
          "Accept": "application/json",
          "Accept-Language": "en_US",
          "Authorization": `Basic ${Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: "grant_type=client_credentials"
      });

      if (!authResponse.ok) {
        throw new Error("Fallo al autenticar con PayPal.");
      }

      const authData = await authResponse.json();
      const accessToken = authData.access_token;

      const orderResponse = await fetch("https://api-m.sandbox.paypal.com/v2/checkout/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          intent: "CAPTURE",
          purchase_units: [{
            amount: {
              currency_code: currency,
              value: Number(amount).toFixed(2)
            }
          }]
        })
      });

      if (!orderResponse.ok) {
        const errData = await orderResponse.json();
        throw new Error(JSON.stringify(errData));
      }

      const orderData = await orderResponse.json();
      res.json({
        isSimulation: false,
        orderId: orderData.id,
        links: orderData.links,
        message: "Orden de PayPal creada con éxito."
      });
    } catch (err: any) {
      console.error("[PayPal Error] failed:", err);
      res.status(500).json({ error: err.message || "Error al iniciar PayPal" });
    }
  });

  // Serve static assets or run Vite middleware
  if (process.env.NODE_ENV !== "production") {
    console.log("[Server] Mounting Vite middleware in development mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("[Server] Serving static assets in production mode...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] KeVICIO.store server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
