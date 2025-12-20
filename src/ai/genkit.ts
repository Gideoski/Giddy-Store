import { genkit, type GenkitErrorCode } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import next from '@genkit-ai/next';
import { z } from 'zod';

// Do not export the genkit object directly
const aiInstance = genkit({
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

// Export an async function to be used by server components/actions.
export async function getAi() {
  return aiInstance;
}

// Re-export the 'ai' object under a different name for defining flows.
export const ai = aiInstance;
