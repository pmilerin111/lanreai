import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn("GEMINI_API_KEY is not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || "" });

export interface Message {
  role: "user" | "model";
  text: string;
  image?: string; // base64
}

export async function chatWithGemini(
  prompt: string,
  history: Message[],
  image?: string,
  useSearch: boolean = false
): Promise<string> {
  try {
    const model = "gemini-3-flash-preview";
    
    const contents = history.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.text }],
    }));

    const currentParts: any[] = [{ text: prompt }];
    
    if (image) {
      // Remove data:image/png;base64, prefix if present
      const base64Data = image.split(",")[1] || image;
      currentParts.push({
        inlineData: {
          data: base64Data,
          mimeType: "image/jpeg", // Assuming jpeg for simplicity, can be dynamic
        },
      });
    }

    contents.push({
      role: "user",
      parts: currentParts,
    });

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        tools: useSearch ? [{ googleSearch: {} }] : undefined,
      },
    });

    return response.text || "I'm sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "An error occurred while communicating with the AI.";
  }
}
