import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function searchWeb(query: string, feedbackHistory: { query: string; rating: 'up' | 'down' }[] = []) {
  const feedbackContext = feedbackHistory.length > 0 
    ? `\n\nFeedback from previous searches: ${JSON.stringify(feedbackHistory)}. Please use this to improve the relevance of your answers.`
    : "";

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: query + feedbackContext,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  const sources = chunks?.map(chunk => chunk.web).filter(Boolean) || [];

  return {
    text: response.text || "",
    sources: sources
  };
}
