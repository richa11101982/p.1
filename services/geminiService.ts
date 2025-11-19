import { GoogleGenAI, Type, Modality } from "@google/genai";

// Initialize the client with the API key from the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes the image using gemini-3-pro-preview to generate funny captions.
 */
export const generateFunnyCaptions = async (base64Image: string): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png', // Assuming PNG for simplicity, API handles most types
              data: base64Image,
            },
          },
          {
            text: "Analyze this image and generate 5 hilarious, viral-worthy meme captions. They should be short, punchy, and relate to the visual context. Return a raw JSON array of strings.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        thinkingConfig: { thinkingBudget: 1024 }, // Enable some reasoning for better humor
      },
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return [];
  } catch (error) {
    console.error("Error generating captions:", error);
    throw error;
  }
};

/**
 * Edits the image using gemini-2.5-flash-image (Nano Banana).
 */
export const remixImage = async (base64Image: string, prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: base64Image,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const parts = response.candidates?.[0]?.content?.parts;
    if (parts && parts[0]?.inlineData?.data) {
      return parts[0].inlineData.data;
    }
    throw new Error("No image data returned");
  } catch (error) {
    console.error("Error remixing image:", error);
    throw error;
  }
};
