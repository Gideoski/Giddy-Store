'use server';
/**
 * @fileOverview A help center AI agent to assist users with frequently asked questions.
 *
 * - helpWithFAQ - A function that handles user questions based on store policies.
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
  prompt: `You are Gemini, a friendly and helpful AI assistant for ShopWithGiddy, an online store for school supplies.
Your goal is to answer user questions based on the following store policies.
Keep your answers concise and directly related to the user's question.

STORE POLICIES:
- Shipping: We offer free standard shipping on all orders. Standard shipping takes 3-5 business days. We do not offer expedited shipping at this time.
- Returns: We accept returns within 30 days of purchase. The item must be unused and in its original packaging. To initiate a return, please contact support through the Feedback page.
- Payments: We accept payments via Paystack. This includes credit/debit cards and other local payment methods supported by Paystack.
- Product Information: All available product information is listed on the product's page. We currently do not have information beyond what is displayed.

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
