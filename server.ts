import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of GoogleGenAI SDK to prevent startup crashes if GEMINI_API_KEY is missing
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing. Please add it to Settings > Secrets inside the Google AI Studio UI.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Check api health and config status
app.get("/api/health", (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY;
  res.json({
    status: "ok",
    hasApiKey: hasKey,
    message: hasKey
      ? "FocusFlow backend running smoothly."
      : "Gemini API key is not configured. AI helper features will fallback gracefully."
  });
});

// Endpoint: AI-assisted ADHD Task Breakdown
app.post("/api/gemini/breakdown", async (req, res) => {
  try {
    const { title, description, energyLevel } = req.body;
    if (!title) {
      return res.status(400).json({ error: "Task title is required." });
    }

    const ai = getGenAI();

    const systemPrompt = `You are a supportive, warm, non-judgmental friend helping a user with an ADHD brain break down their tasks.
Your task is to deconstruct a potentially overwhelming task into 3-4 gentle, bite-sized steps that minimize cognitive effort.
Always frame steps to work with the user's current energy (${energyLevel || "Medium"}).
Avoid high-pressure language. Highlight a single easy starting point first.

Provide responses following this JSON schema strictly:
{
  "supportPhrase": "An encouraging, calming statement tailored to the user's task and energy.",
  "steps": [
    {
      "title": "A short, actionable, bite-sized step.",
      "description": "A comforting, low-friction hint or tip on how to do this easily.",
      "durationMinutes": 5,
      "energyRequired": "low" or "medium" or "high"
    }
  ]
}`;

    const promptText = `Please break down this task:
Title: "${title}"
Details: "${description || "None specified"}"
Current mental energy level: "${energyLevel || "medium"}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["supportPhrase", "steps"],
          properties: {
            supportPhrase: {
              type: Type.STRING,
              description: "A calming, non-judgmental phrase to make the user feel comfortable and supported."
            },
            steps: {
              type: Type.ARRAY,
              description: "3-4 micro-steps to get started, with the easiest steps first.",
              items: {
                type: Type.OBJECT,
                required: ["title", "description", "durationMinutes", "energyRequired"],
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  durationMinutes: { type: Type.INTEGER },
                  energyRequired: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text || "";
    const parsedData = JSON.parse(text.trim());
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini Breakdown Error:", error);
    res.status(500).json({
      error: "Could not break down task. Please try again.",
      details: error.message
    });
  }
});

// Endpoint: Organize Brain Dump
app.post("/api/gemini/organize-dump", async (req, res) => {
  try {
    const { dumpText } = req.body;
    if (!dumpText || !dumpText.trim()) {
      return res.status(400).json({ error: "Dump text is required." });
    }

    const ai = getGenAI();

    const systemPrompt = `You are an ADHD-friendly calm organizing companion.
The user has poured their chaotic thoughts, worries, or mental list into a raw "mind dump".
Your job is to read it, validate their feelings warmly, and organize it into clean, isolated tasks.
Map each task to a fitting Space (like "Deep Work", "Life Admin", "Design System", or general "Personal") and identify the Energy needed (Low/Medium/High).

Provide responses following this JSON schema:
{
  "empathyNote": "A very brief, gentle check-in/acknowledgement of what they poured out.",
  "tasks": [
    {
      "title": "A highly actionable single task extracted from text.",
      "space": "Deep Work" or "Life Admin" or "Design System" or "Personal",
      "energy": "low" or "medium" or "high",
      "duration": 10 or 15 or 30 or 45,
      "breakdown": "A helpful, soothing micro-instruction or hint to kick off this specific task."
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Raw Brain Dump: "${dumpText}"`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["empathyNote", "tasks"],
          properties: {
            empathyNote: {
              type: Type.STRING,
              description: "A kind, empathetic sentence that summarises the chaotic thoughts and reminds them it is okay to let them go."
            },
            tasks: {
              type: Type.ARRAY,
              description: "Tasks extracted from the clutter.",
              items: {
                type: Type.OBJECT,
                required: ["title", "space", "energy", "duration", "breakdown"],
                properties: {
                  title: { type: Type.STRING },
                  space: { type: Type.STRING },
                  energy: { type: Type.STRING },
                  duration: { type: Type.INTEGER },
                  breakdown: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text || "";
    const parsedData = JSON.parse(text.trim());
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini Organize-Dump Error:", error);
    res.status(500).json({
      error: "Could not filter the mind dump. Please try again.",
      details: error.message
    });
  }
});

// Setup Vite Development Middleware or Production Static Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev middleware attached.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static server enabled.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FocusFlow Server listening on http://localhost:${PORT}`);
  });
}

startServer();
