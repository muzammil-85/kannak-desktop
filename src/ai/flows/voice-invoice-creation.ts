// The use server directive is necessary here because we're in the 'flows' directory which is server-only.
'use server';

/**
 * @fileOverview A flow for creating invoices using voice commands.
 *
 * - createInvoiceFromVoice - A function that takes voice input and returns a structured invoice.
 * - CreateInvoiceFromVoiceInput - The input type for the createInvoiceFromVoice function.
 * - CreateInvoiceFromVoiceOutput - The return type for the createInvoiceFromVoice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CreateInvoiceFromVoiceInputSchema = z.object({
  voiceInput: z
    .string()
    .describe("The user's voice input as a string, describing the invoice details."),
});
export type CreateInvoiceFromVoiceInput = z.infer<typeof CreateInvoiceFromVoiceInputSchema>;

const CreateInvoiceFromVoiceOutputSchema = z.object({
  invoiceDetails: z
    .string()
    .describe('A structured string containing the parsed invoice details.'),
});
export type CreateInvoiceFromVoiceOutput = z.infer<typeof CreateInvoiceFromVoiceOutputSchema>;

export async function createInvoiceFromVoice(input: CreateInvoiceFromVoiceInput): Promise<CreateInvoiceFromVoiceOutput> {
  return createInvoiceFromVoiceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'createInvoiceFromVoicePrompt',
  input: {schema: CreateInvoiceFromVoiceInputSchema},
  output: {schema: CreateInvoiceFromVoiceOutputSchema},
  prompt: `You are an AI assistant that converts voice input into structured invoice details.

  The user will provide voice input describing the invoice. Parse this information to extract key details such as customer name, items sold, quantities, and prices.

  Voice Input: {{{voiceInput}}}

  Return the invoice details in a structured, easy-to-read format.`,
});

const createInvoiceFromVoiceFlow = ai.defineFlow(
  {
    name: 'createInvoiceFromVoiceFlow',
    inputSchema: CreateInvoiceFromVoiceInputSchema,
    outputSchema: CreateInvoiceFromVoiceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
