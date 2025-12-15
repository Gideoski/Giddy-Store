'use server';

/**
 * @fileOverview An AI chatbot that answers user questions about the store.
 *
 * - helpUserWithFAQ - A function that handles the user's question and returns an answer.
 * - HelpUserWithFAQInput - The input type for the helpUserWithFAQ function.
 * - HelpUserWithFAQOutput - The return type for the helpUserWithFAQ function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HelpUserWithFAQInputSchema = z.object({
  question: z.string().describe('The user question about the store.'),
});
export type HelpUserWithFAQInput = z.infer<typeof HelpUserWithFAQInputSchema>;

const HelpUserWithFAQOutputSchema = z.object({
  answer: z.string().describe('The answer to the user question.'),
});
export type HelpUserWithFAQOutput = z.infer<typeof HelpUserWithFAQOutputSchema>;

export async function helpUserWithFAQ(input: HelpUserWithFAQInput): Promise<HelpUserWithFAQOutput> {
  return helpUserWithFAQFlow(input);
}

const prompt = ai.definePrompt({
  name: 'helpUserWithFAQPrompt',
  input: {schema: HelpUserWithFAQInputSchema},
  output: {schema: HelpUserWithFAQOutputSchema},
  prompt: `You are a chatbot that answers user questions about the GiddyStore e-commerce website, which sells school materials like books, pens, and mathematical sets. Answer the following question:\n\nQuestion: {{{question}}}`,
});

const helpUserWithFAQFlow = ai.defineFlow(
  {
    name: 'helpUserWithFAQFlow',
    inputSchema: HelpUserWithFAQInputSchema,
    outputSchema: HelpUserWithFAQOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
