import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route to fetch root definition and etymology using Gemini
  app.post("/api/verb-details", async (req, res) => {
    try {
      const { verb, meaning } = req.body;
      if (!verb) {
        return res.status(400).json({ error: "Verb is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY is not configured in environment variables." });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const prompt = `You are an expert in Classical Arabic, Quranic linguistic root analysis, and etymology.
Analyze the Quranic Arabic verb: "${verb}" (which generally means "${meaning || ''}").

Your output MUST be a JSON object with the following fields:
1. "definition": A concise, engaging dictionary root definition explaining the base, primary meaning of the root in Classical Arabic, translated into clear English. Include how it relates to the general meaning.
2. "etymology": A short, fascinating etymological summary explaining the origin and development of the root, and how this specific root carries its meaning or is highlighted in Quranic contexts.
3. "root_letters": The 3 or 4 letter Arabic root of the verb (e.g., ك - ت - ب or ف - ع - ل).

Output strictly JSON matching the responseSchema.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              definition: { 
                type: Type.STRING, 
                description: "The primary dictionary definition of the root in English." 
              },
              etymology: { 
                type: Type.STRING, 
                description: "Short etymological summary / Quranic context explanation." 
              },
              root_letters: { 
                type: Type.STRING, 
                description: "3 or 4 letter Arabic root." 
              }
            },
            required: ["definition", "etymology", "root_letters"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        return res.status(500).json({ error: "No response text received from Gemini API." });
      }

      const data = JSON.parse(text);
      return res.json(data);
    } catch (error: any) {
      console.error("Error in /api/verb-details:", error);
      return res.status(500).json({ error: error.message || "Failed to fetch verb details" });
    }
  });

  // Vite integration middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
