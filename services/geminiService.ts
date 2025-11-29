import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateTitle = async (content: string): Promise<string> => {
  if (!content.trim()) return "New Note";
  
  try {
    const ai = getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a concise, engaging title (max 5 words) for this note content. Return ONLY the title text, no quotes or markup.\n\nContent:\n${content.substring(0, 1000)}`,
    });
    return response.text?.trim() || "Untitled Note";
  } catch (error) {
    console.error("AI Title Gen Error:", error);
    return "Untitled Note";
  }
};

export const summarizeNote = async (content: string): Promise<string> => {
  try {
    const ai = getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Summarize the following note into a concise bulleted list (max 3 bullets). Return markdown.\n\nContent:\n${content}`,
    });
    return response.text?.trim() || "";
  } catch (error) {
    console.error("AI Summary Error:", error);
    throw error;
  }
};

export const polishText = async (content: string): Promise<string> => {
  try {
    const ai = getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Rewrite the following text to be more professional, clear, and correct grammar. Keep the tone natural.\n\nText:\n${content}`,
    });
    return response.text?.trim() || content;
  } catch (error) {
    console.error("AI Polish Error:", error);
    throw error;
  }
};

export const continueWriting = async (content: string): Promise<string> => {
  try {
    const ai = getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Continue writing this note naturally. Provide the next paragraph (max 3 sentences). Do not repeat the prompt.\n\nCurrent text:\n${content}`,
    });
    return response.text?.trim() || "";
  } catch (error) {
    console.error("AI Continue Error:", error);
    throw error;
  }
};