'use server';
/**
 * @fileOverview A GiddyStore FAQ AI agent.
 *
 * - helpUserWithFaq - A function that handles the user's FAQ questions.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const FaqInputSchema = z.string();
const FaqResponseSchema = z.string();

export async function helpUserWithFaq(input: z.infer<typeof FaqInputSchema>): Promise<z.infer<typeof FaqResponseSchema>> {
  return helpUserWithFaqFlow(input);
}

const prompt = ai.definePrompt(
  {
    name: 'helpUserWithFaqPrompt',
    input: { schema: FaqInputSchema },
    output: { schema: FaqResponseSchema },
    prompt: `You are Gemini, a large language model, trained by Google. You are acting as the AI assistant for GiddyStore, an online shop that sells school supplies. Your goal is to answer user questions about the store, its products, and its policies.

You must answer the following user question:
"{{{input}}}"

Here is some context about GiddyStore:
- **Products**: We sell notebooks, pens, geometric math sets, backpacks, exercise books, and other stationery.
- **Pricing**: Prices are in Nigerian Naira (NGN), denoted by '₦'.
- **Shipping**: We offer free shipping on all orders.
- **Payments**: We accept payments via Paystack. For users without a Paystack key, we process a "dummy" payment.
- **Orders**: Users can view their order history and track the status (Processing, Shipped, Delivered). Admins can manage all orders.
- **Feedback**: Users can submit feedback through the app.

Keep your answers helpful and factual. If you don't know the answer, say "I'm not sure I can help with that, but you can check our product pages or contact our support team." Do not make up information.
`,
  },
);

const helpUserWithFaqFlow = ai.defineFlow(
  {
    name: 'helpUserWithFaqFlow',
    inputSchema: FaqInputSchema,
    outputSchema: FaqResponseSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
