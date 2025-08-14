'use server';

/**
 * @fileOverview AI-powered invoice item suggestion flow.
 *
 * - suggestInvoiceItems - A function that suggests item descriptions and pricing based on keywords.
 * - SuggestInvoiceItemsInput - The input type for the suggestInvoiceItems function.
 * - SuggestInvoiceItemsOutput - The return type for the suggestInvoiceItems function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestInvoiceItemsInputSchema = z.object({
  keywords: z
    .string()
    .describe('Keywords describing the product or service.'),
});
export type SuggestInvoiceItemsInput = z.infer<typeof SuggestInvoiceItemsInputSchema>;

const SuggestInvoiceItemsOutputSchema = z.object({
  suggestions: z.array(
    z.object({
      description: z.string().describe('Suggested item description.'),
      price: z.number().describe('Suggested price for the item.'),
    })
  ).describe('Array of suggested invoice items.'),
});
export type SuggestInvoiceItemsOutput = z.infer<typeof SuggestInvoiceItemsOutputSchema>;

export async function suggestInvoiceItems(input: SuggestInvoiceItemsInput): Promise<SuggestInvoiceItemsOutput> {
  return suggestInvoiceItemsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestInvoiceItemsPrompt',
  input: {schema: SuggestInvoiceItemsInputSchema},
  output: {schema: SuggestInvoiceItemsOutputSchema},
  prompt: `You are an invoicing assistant. Given keywords describing a product or service, suggest appropriate item descriptions and pricing.

Keywords: {{{keywords}}}

Format your response as a JSON array of objects, each with a 'description' and a 'price' field.

Example:
[
  {
    "description": "Consulting services - Initial consultation",
    "price": 150.00
  },
  {
    "description": "Project management services - Weekly project management",
    "price": 800.00
  }
]
`,
});

const suggestInvoiceItemsFlow = ai.defineFlow(
  {
    name: 'suggestInvoiceItemsFlow',
    inputSchema: SuggestInvoiceItemsInputSchema,
    outputSchema: SuggestInvoiceItemsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
