
import { GoogleGenAI, Type } from "@google/genai";
import { AIParseResult, Transaction } from "../types";

export const parsePaymentCommand = async (input: string): Promise<AIParseResult> => {
  try {
    // Initialize GoogleGenAI inside the function to ensure the latest API key is used
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Parse this natural language payment command: "${input}"`,
      config: {
        systemInstruction: "You are a payment processing assistant. Extract structured data from natural language payment requests. If details are missing, return null for those fields.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            amount: { type: Type.NUMBER, description: "The numeric value of the money mentioned." },
            recipient: { type: Type.STRING, description: "The person or company being paid." },
            category: { type: Type.STRING, description: "The logical category for this payment (e.g., Food, Rent, Entertainment)." },
            note: { type: Type.STRING, description: "A short reason or note for the payment." }
          },
          required: ["amount", "recipient"]
        }
      }
    });

    return JSON.parse(response.text.trim()) as AIParseResult;
  } catch (error) {
    console.error("AI Parsing error:", error);
    return { error: "Could not parse command" };
  }
};

export const getFinancialInsights = async (transactions: Transaction[], balance: number): Promise<string> => {
  try {
    // Initialize GoogleGenAI inside the function to ensure the latest API key is used
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const summary = transactions.map(t => `${t.type === 'expense' ? '-' : '+'}$${t.amount} to ${t.recipient} (${t.category})`).join(', ');
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Current Balance: $${balance}. Recent transactions: ${summary}. Provide 3 short, actionable financial tips based on this data. Keep it concise.`,
    });
    return response.text || "No insights available at this time.";
  } catch (error) {
    return "Analyzing your finances...";
  }
};
