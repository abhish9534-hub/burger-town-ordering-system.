import { GoogleGenAI, Type } from "@google/genai";

export const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getMealRecommendations(menuItems: string[], cartItems: string[]) {
  if (cartItems.length === 0) return [];
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a professional restaurant upsell assistant. 
      Based on the items currently in the customer's cart: [${cartItems.join(', ')}], 
      suggest 3 complementary items from our actual menu: [${menuItems.join(', ')}].
      
      Requirements:
      1. ONLY suggest items that exist in the provided menu.
      2. Suggest items that complement the current cart (e.g., drinks and fries for burgers).
      3. Return a JSON array of exactly 3 item names.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error('Gemini Recommendation Error:', error);
    return [];
  }
}
