import { GoogleGenAI, Type } from "@google/genai";
import { FinancialData } from '../types';

// Alias to match the prompt's terminology, linking to our shared type definition
export type ParsedWorkflow = FinancialData;

export interface AdvicePlan {
  title: string;
  monthly_amount: number;
  rationale: string;
  expected_return_range: string;
  liquidity_note: string;
  allocation: { asset: string; percent: number }[];
  budget_fit_reason: string;
  savings_tips: string[];
  execution_steps: { title: string; detail: string }[];
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    income: { type: Type.NUMBER },
    payday: { type: Type.NUMBER },
    recurring: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          amount: { type: Type.NUMBER },
          date: { type: Type.NUMBER },
          type: { type: Type.STRING, enum: ['bill', 'emi', 'invest', 'subscription'] }
        },
        required: ['name', 'amount', 'date', 'type']
      }
    },
    goals: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          months: { type: Type.NUMBER, nullable: true },
          targetAmount: { type: Type.NUMBER, nullable: true }
        },
        required: ['name']
      }
    },
    preferences: {
      type: Type.OBJECT,
      properties: {
        risk: { type: Type.STRING, enum: ['conservative', 'balanced', 'growth'] }
      },
      required: ['risk']
    }
  },
  required: ['income', 'payday', 'recurring', 'goals', 'preferences']
};

/**
 * Sends natural language text to Gemini to parse into structured financial data.
 */
export const parseFinancialText = async (text: string): Promise<ParsedWorkflow> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: text,
    config: {
      systemInstruction: `You are a financial assistant. Extract financial data from the text into the specified JSON structure.
      - Income: Monthly salary/income.
      - Payday: Date of salary credit (1-31).
      - Recurring: List of expenses/investments. Type must be 'bill', 'emi', 'invest', or 'subscription'.
      - Goals: Financial goals mentioned. Parse 'targetAmount' if a cost is mentioned (e.g. "Car for 5L").
      - Preferences: Risk profile ('conservative', 'balanced', 'growth'). Default to 'balanced' if not clear.
      
      Infer missing fields reasonably. If currency is not specified, assume INR.`,
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA
    }
  });

  const textResponse = response.text;
  if (!textResponse) {
    throw new Error("Gemini returned empty response");
  }

  const result = JSON.parse(textResponse);
  // Ensure customReminders exists in the return object even if AI doesn't parse it (schema doesn't require it yet)
  return { ...result, customReminders: [] } as ParsedWorkflow;
};

/**
 * Parses a handwritten budget image.
 */
export const parseBudgetFromImage = async (base64Data: string, mimeType: string): Promise<ParsedWorkflow> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        { inlineData: { mimeType, data: base64Data } },
        { text: "Analyze this image of a handwritten or printed budget. Extract the income, expenses (as recurring items), and any financial goals mentioned. Convert to the specified JSON format. If exact dates aren't clear, estimate them or use 1 for income and 5 for expenses." }
      ]
    },
    config: {
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA
    }
  });

  const textResponse = response.text;
  if (!textResponse) {
    throw new Error("Gemini returned empty response for image");
  }

  const result = JSON.parse(textResponse);
  return { ...result, customReminders: [] } as ParsedWorkflow;
};

/**
 * Sends the structured financial workflow to the advice endpoint.
 */
export const requestInvestmentAdvice = async (workflow: ParsedWorkflow): Promise<AdvicePlan[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Based on this financial profile, generate 3 investment plans (Conservative, Balanced, Growth). 
    User Profile: ${JSON.stringify(workflow)}.
    For each plan, provide:
    1. A detailed allocation breakdown (e.g., 50% Index Funds, 30% Debt).
    2. A 'budget_fit_reason' explaining why this fits their specific income/expense gap.
    3. 'savings_tips' tailored to their recurring expenses to help fund this.
    4. 'execution_steps' which is a step-by-step broker-style guide on how to actually buy/start.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            monthly_amount: { type: Type.NUMBER },
            rationale: { type: Type.STRING },
            expected_return_range: { type: Type.STRING },
            liquidity_note: { type: Type.STRING },
            allocation: {
               type: Type.ARRAY,
               items: {
                   type: Type.OBJECT,
                   properties: {
                       asset: { type: Type.STRING },
                       percent: { type: Type.NUMBER }
                   }
               }
            },
            budget_fit_reason: { type: Type.STRING },
            savings_tips: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
            },
            execution_steps: {
              type: Type.ARRAY,
              items: { 
                  type: Type.OBJECT,
                  properties: {
                      title: { type: Type.STRING },
                      detail: { type: Type.STRING }
                  }
              }
            }
          },
          required: ['title', 'monthly_amount', 'rationale', 'expected_return_range', 'liquidity_note', 'allocation', 'budget_fit_reason', 'savings_tips', 'execution_steps']
        }
      }
    }
  });

  const textResponse = response.text;
  if (!textResponse) {
    throw new Error("Gemini returned empty response for advice");
  }

  return JSON.parse(textResponse) as AdvicePlan[];
};

/**
 * Chat with the financial agent context-aware.
 */
export const chatWithFinancialAgent = async (message: string, context: FinancialData): Promise<string> => {
  const contextStr = JSON.stringify(context);
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `User Context: ${contextStr}. User Question: ${message}`,
    config: {
      systemInstruction: "You are a helpful, empathetic, and smart financial guide for QuickFinance. Answer the user's questions based on their provided financial data (income, expenses, goals). Keep answers concise (under 100 words) unless asked for details. Be encouraging."
    }
  });
  return response.text || "I'm having trouble thinking right now. Try again?";
};
