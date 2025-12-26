import { GoogleGenAI } from "@google/genai";
import { NewsItem } from '../types';

let genAI: GoogleGenAI | null = null;

try {
  if (process.env.API_KEY) {
    genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
} catch (e) {
  console.error("Failed to initialize Gemini Client", e);
}

const SYSTEM_INSTRUCTION = `
You are the narrative engine for a cyberpunk trading game called "Liquidate: Deep Water".
The setting is New Atlantis, a city ruled by liquidity.
Characters:
1. "The Architect" (AI, cold, calculating, controls the market).
2. "Old Sam" (Retired physicist, mentor, helpful but cryptic).
3. "News Wire" (Standard dystopic financial news).

Keep responses short, punchy, and atmospheric. Max 20 words.
`;

export const generateMarketCommentary = async (
  price: number,
  trend: string,
  stress: number
): Promise<NewsItem | null> => {
  if (!genAI) return null;

  const prompt = `
    Context: Price is ${price.toFixed(2)}, Trend is ${trend}, Player Stress is ${stress}%.
    Generate a single news headline or character quote based on this context.
    Return JSON format: { "headline": "text", "source": "The Architect" | "Old Sam" | "News Wire", "sentiment": "POSITIVE" | "NEGATIVE" | "NEUTRAL" }
  `;

  try {
    const response = await genAI.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
      }
    });

    const text = response.text;
    if (text) {
      const parsed = JSON.parse(text);
      return {
        id: Math.random().toString(36).substring(7),
        headline: parsed.headline,
        source: parsed.source,
        sentiment: parsed.sentiment,
        timestamp: Date.now()
      };
    }
    return null;
  } catch (error) {
    console.error("Gemini generation error:", error);
    return null;
  }
};
