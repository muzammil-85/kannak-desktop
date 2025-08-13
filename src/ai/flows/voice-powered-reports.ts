'use server';

/**
 * @fileOverview Implements a Genkit flow for voice-powered report generation.
 *
 * - generateReportFromVoiceCommand - A function that generates a report based on voice input.
 * - GenerateReportFromVoiceCommandInput - The input type for the generateReportFromVoiceCommand function.
 * - GenerateReportFromVoiceCommandOutput - The return type for the generateReportFromVoiceCommand function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateReportFromVoiceCommandInputSchema = z.object({
  voiceCommand: z
    .string()
    .describe('The voice command spoken by the user requesting a report.'),
});
export type GenerateReportFromVoiceCommandInput = z.infer<
  typeof GenerateReportFromVoiceCommandInputSchema
>;

const GenerateReportFromVoiceCommandOutputSchema = z.object({
  reportType: z
    .string()
    .describe(
      'The type of report requested (e.g., Sales, Purchases, Expenses, Daybook).'
    ),
  dateRange: z
    .string()
    .optional()
    .describe(
      'The date range for the report, if specified in the voice command (e.g., Last Week, This Month).'
    ),
  reportData: z
    .string()
    .optional()
    .describe('The requested report data based on the voice command.'),
});
export type GenerateReportFromVoiceCommandOutput = z.infer<
  typeof GenerateReportFromVoiceCommandOutputSchema
>;

export async function generateReportFromVoiceCommand(
  input: GenerateReportFromVoiceCommandInput
): Promise<GenerateReportFromVoiceCommandOutput> {
  return generateReportFromVoiceCommandFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateReportFromVoiceCommandPrompt',
  input: {schema: GenerateReportFromVoiceCommandInputSchema},
  output: {schema: GenerateReportFromVoiceCommandOutputSchema},
  prompt: `You are an AI assistant designed to process voice commands for report generation.

  The user will provide a voice command, and your task is to extract the following information:

  1.  reportType: Determine the type of report the user is requesting (e.g., Sales, Purchases, Expenses, Daybook).
  2.  dateRange: Identify the date range specified in the voice command (e.g., Last Week, This Month, Today, {{today}}).
  3.  If the report is not one of the specific reports, respond with an empty reportType.

  Here are some examples:

  *   Voice Command: \"Show me last week's sales.\"
  *   Output:
  *   {
  *   reportType: \"Sales\",
  *   dateRange: \"Last Week\"
  *   }

  *   Voice Command: \"What were my expenses this month?\"
  *   Output:
  *   {
  *   reportType: \"Expenses\",
  *   dateRange: \"This Month\"
  *   }
  Voice Command: \"List all transactions from today\"
  *   Output:
  *   {
  *   reportType: \"Daybook\",
  *   dateRange: \"Today\"
  *   }

  Voice Command: \"Summarize my profits.\"
  *   Output:
  *   {
  *   reportType: \"\"
  *   }

  Voice Command: \"Sales from January 1 2024 to January 7 2024\"
  *   Output:
  *   {
  *   reportType: \"Sales\",
  *   dateRange: \"January 1 2024 to January 7 2024\"
  *   }

  Voice Command: \"Projected Revenue\"
  *   Output:
  *   {
  *   reportType: \"\"
  *   }

  Now, process the following voice command:

  Voice Command: {{{voiceCommand}}}
  `,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
    ],
  },
});

const generateReportFromVoiceCommandFlow = ai.defineFlow(
  {
    name: 'generateReportFromVoiceCommandFlow',
    inputSchema: GenerateReportFromVoiceCommandInputSchema,
    outputSchema: GenerateReportFromVoiceCommandOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
