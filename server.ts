import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: "8mb" }));

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function getImageBetaClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      timeout: 300_000,
      headers: { "User-Agent": "aistudio-build" },
    },
  });
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "BloomTN" });
});

/**
 * Nano Banana 3 (v1beta) Layered SVG generation for luxury botanical greeting cards
 * and custom bouquet keepsake prints.
 */
app.post("/api/bouquet/layered-svg", async (req, res) => {
  try {
    const imageBetaAi = getImageBetaClient();
    if (!imageBetaAi) {
      res.status(503).json({
        error:
          "A paid-tier GEMINI_API_KEY is required in Settings > Secrets to generate Nano Banana 3 layered SVG artwork.",
      });
      return;
    }

    const { prompt, cardTitle, cardMessage, palette } = req.body as {
      prompt?: string;
      cardTitle?: string;
      cardMessage?: string;
      palette?: string;
    };

    const cleanPrompt = (prompt || "").trim();
    if (!cleanPrompt || cleanPrompt.length > 800) {
      res.status(400).json({
        error: "Please provide a floral card prompt between 1 and 800 characters.",
      });
      return;
    }

    const titleLine = (cardTitle || "With Warmth & Grace").trim().slice(0, 80);
    const messageLine = (cardMessage || "Handcrafted in Coimbatore").trim().slice(0, 120);
    const paletteHint = (palette || "Blush Rose, Warm Ivory, Sage Green, Deep Rose").trim();

    const fullPrompt = [
      `Create a refined botanical luxury greeting card illustration in layered vector style: ${cleanPrompt}.`,
      `Color palette: ${paletteHint}.`,
      `Include clean, legible editorial typography layers with heading "${titleLine}" and subtext "${messageLine}".`,
      `Organize distinct semantic <g> layers for background paper, botanical foliage, focal blooms, satin ribbon accent, and typography.`,
    ].join(" ");

    const interaction = (await imageBetaAi.interactions.create({
      model: "gemini-nano-banana-3",
      input: fullPrompt,
      stream: false,
      generation_config: {
        image_config: { task: "svg_layering" },
        thinking_level: "medium",
      },
      store: false,
    } as Parameters<typeof imageBetaAi.interactions.create>[0])) as {
      steps?: Array<{
        type?: string;
        content?: Array<{ type?: string; data?: string; mime_type?: string }>;
      }>;
      output_image?: { data?: string; mime_type?: string };
    };

    let svgMarkup = "";
    let previewDataUrl = "";

    for (const step of interaction.steps ?? []) {
      if (step.type === "model_output") {
        for (const block of step.content ?? []) {
          if (block.type === "image" && block.data) {
            const mime = block.mime_type || "";
            if (mime.includes("svg")) {
              svgMarkup = Buffer.from(block.data, "base64").toString("utf-8");
            } else if (!previewDataUrl) {
              previewDataUrl = `data:${mime || "image/png"};base64,${block.data}`;
            }
          }
        }
      }
    }

    if (!svgMarkup && interaction.output_image?.data) {
      const mime = interaction.output_image.mime_type || "";
      if (mime.includes("svg")) {
        svgMarkup = Buffer.from(interaction.output_image.data, "base64").toString("utf-8");
      } else if (!previewDataUrl) {
        previewDataUrl = `data:${mime || "image/png"};base64,${interaction.output_image.data}`;
      }
    }

    if (!svgMarkup) {
      res.status(502).json({
        error:
          "Nano Banana 3 did not return an image/svg+xml layer output. Check that your paid API key supports gemini-nano-banana-3.",
        previewDataUrl: previewDataUrl || undefined,
      });
      return;
    }

    res.json({
      svg: svgMarkup,
      previewDataUrl: previewDataUrl || undefined,
    });
  } catch (err: unknown) {
    const status =
      typeof err === "object" && err !== null && "status" in err && typeof err.status === "number"
        ? err.status
        : 500;
    const rawMessage = err instanceof Error ? err.message : "Failed to generate layered SVG.";
    let friendly = rawMessage;
    if (status === 429 || rawMessage.includes("RESOURCE_EXHAUSTED")) {
      friendly =
        "Nano Banana 3 requires a billing-enabled paid API key. Please select a paid key in Settings > Secrets.";
    } else if (status === 403 || status === 400) {
      friendly = `Gemini API returned (${status}): ${rawMessage}. Please verify your API key in Settings > Secrets.`;
    }
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: friendly });
  }
});

/**
 * Gemini 4 Hydrogen concierge recommendation for custom bouquet recipes.
 */
app.post("/api/bouquet/recommend", async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "GEMINI_API_KEY is not configured in Settings > Secrets.",
      });
      return;
    }

    const { occasion, mood, budgetInr } = req.body as {
      occasion?: string;
      mood?: string;
      budgetInr?: number;
    };

    const prompt = `Suggest a luxury Tamil Nadu floral bouquet recipe for occasion "${(occasion || "Anniversary").slice(0, 60)}", mood "${(mood || "Romantic & timeless").slice(0, 120)}", approximate budget ₹${Number(budgetInr) || 1200}. Use only flower ids from: pink-lily, white-lily, pink-rose, red-rose, white-rose, sunflower, tulip, orchid, babys-breath, eucalyptus. Use wrapping ids from: blush-pink, classic-white, kraft-paper, transparent, premium-layered. Use ribbon ids from: satin-pink, red, white, burgundy, gold.`;

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: prompt,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            floralNote: { type: "string" },
            cardMessage: { type: "string" },
            wrappingId: { type: "string" },
            ribbonId: { type: "string" },
            stems: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  flowerId: { type: "string" },
                  quantity: { type: "integer" },
                },
                required: ["flowerId", "quantity"],
              },
            },
          },
          required: ["title", "floralNote", "cardMessage", "wrappingId", "ribbonId", "stems"],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || "{}");
    res.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unable to generate bouquet recipe.";
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "localhost", () => {
  console.log(`BloomTN server running on http://localhost:${PORT}`);
});
}

startServer();
