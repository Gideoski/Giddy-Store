'use server';

import { genkit } from 'genkit';
import next from '@genkit-ai/next';
import { googleAI } from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [next(), googleAI({ apiKey: process.env.GEMINI_API_KEY })],
  model: 'googleai/gemini-2.5-flash',
});
