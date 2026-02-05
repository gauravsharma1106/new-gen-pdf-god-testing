import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please select one from the settings.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateContent = async (prompt: string, context?: string): Promise<string> => {
  try {
    const ai = getClient();
    const systemInstruction = "You are a helpful document assistant. You help users generate content for PDFs, resumes, and letters. Output HTML formatted content suitable for a document body (e.g., using h1, h2, p, ul, li tags) unless requested otherwise. Do not include <html> or <body> tags, just the inner content.";
    
    const finalPrompt = context 
      ? `Context: ${context}\n\nTask: ${prompt}`
      : prompt;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: finalPrompt,
      config: {
        systemInstruction,
      }
    });

    return response.text || "";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const enhanceText = async (text: string, mode: 'summarize' | 'expand' | 'professional'): Promise<string> => {
   try {
    const ai = getClient();
    let instruction = "";
    switch(mode) {
      case 'summarize': instruction = "Summarize the following text concisely."; break;
      case 'expand': instruction = "Expand on the following text with more detail and depth."; break;
      case 'professional': instruction = "Rewrite the following text to sound more professional and polished."; break;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Text to process:\n${text}`,
      config: {
        systemInstruction: instruction,
      }
    });

    return response.text || text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}
