import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Lazily initialize Gemini SDK strictly on the server side so API keys never reach browser bundles.
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      assistantConfigured: Boolean(getGeminiClient()),
    });
  });

  app.post('/api/assistant', async (req, res) => {
    try {
      const { question, snapshot } = req.body ?? {};
      if (typeof question !== 'string' || question.trim().length === 0 || question.length > 600) {
        res.status(400).json({ error: 'Please provide a concise business question (max 600 characters).' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Live AI assistant is not configured on this server. Using local analysis fallback.',
        });
        return;
      }

      const safeSnapshot =
        snapshot && typeof snapshot === 'object' ? JSON.stringify(snapshot).slice(0, 8000) : '{}';

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'You are BizFlow Business Assistant, a concise financial and operations analyst for small businesses in Nigeria and West Africa. ' +
          'Answer strictly using the provided JSON business snapshot. Use plain, clear bullet points and exact numbers with currency codes from the snapshot. ' +
          'Do not invent data, make speculative financial forecasts, or recommend risky investments. Keep responses under 220 words.',
        input: `Business data snapshot (JSON):\n${safeSnapshot}\n\nOwner question:\n${question.trim()}`,
        store: false,
      });

      const answer = interaction.output_text?.trim();
      if (!answer) {
        res.status(502).json({ error: 'No response text was returned by the assistant.' });
        return;
      }

      res.json({ answer, source: 'gemini' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to reach AI assistant.';
      console.error('[BizFlow API] Assistant request failed:', message);
      res.status(502).json({ error: 'The AI assistant encountered an issue. Please try again shortly.' });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BizFlow server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BizFlow server:', err);
  process.exit(1);
});
