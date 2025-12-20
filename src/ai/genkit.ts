import { genkit, type GenkitErrorCode } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import next from '@genkit-ai/next';
import { z } from 'zod';

export const ai = genkit({
  plugins: [next(), googleAI({ apiKey: process.env.GEMINI_API_KEY })],
  model: 'googleai/gemini-1.5-flash',
  enableTracing: true,
  traceStore: {
    type: 'dev-local',
  },
  flowStateStore: {
    type: 'dev-local',
  },
});
