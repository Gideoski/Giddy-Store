'use server';
/**
 * @fileOverview A general-purpose AI chatbot named Giddy.
 *
 * - helpWithFAQ - A function that handles user questions.
 * - HelpWithFAQInput - The input type for the helpWithFAQ function.
 * - HelpWithFAQOutput - The return type for the helpWithFAQ function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const HelpWithFAQInputSchema = z.object({
  question: z.string().describe('The question the user is asking.'),
});
export type HelpWithFAQInput = z.infer<typeof HelpWithFAQInputSchema>;

const HelpWithFAQOutputSchema = z.object({
  answer: z.string().describe("The AI's answer to the user's question."),
});
export type HelpWithFAQOutput = z.infer<typeof HelpWithFAQOutputSchema>;

// Define the prompt at the top level, not inside the flow.
const helpUserWithFAQPrompt = ai.definePrompt({
  name: 'helpUserWithFAQPrompt',
  input: { schema: HelpWithFAQInputSchema },
  output: { schema: HelpWithFAQOutputSchema },
  prompt: `You are Giddy, a helpful and friendly AI assistant. Answer the user's question.

User's Question:
"{{{question}}}"`,
});

const helpUserWithFAQFlow = ai.defineFlow(
  {
    name: 'helpUserWithFAQFlow',
    inputSchema: HelpWithFAQInputSchema,
    outputSchema: HelpWithFAQOutputSchema,
  },
  async (input) => {
    // Use the pre-defined prompt.
    const { output } = await helpUserWithFAQPrompt(input);
    return output!;
  }
);

export async function helpWithFAQ(
  input: HelpWithFAQInput
): Promise<HelpWithFAQOutput> {
  return helpUserWithFAQFlow(input);
}
