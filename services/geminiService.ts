import { GoogleGenAI, Type } from "@google/genai";
import { Recipe } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const RECIPE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    description: { type: Type.STRING },
    prepTime: { type: Type.STRING },
    cookTime: { type: Type.STRING },
    servings: { type: Type.NUMBER },
    difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard"] },
    cuisine: { type: Type.STRING },
    category: { type: Type.STRING, enum: ['Appetizer', 'Main Course', 'Dessert', 'Beverage', 'Street Food'] },
    calories: { type: Type.NUMBER },
    ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
    instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
    tips: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ["title", "description", "ingredients", "instructions", "difficulty", "category"]
};

/**
 * Generates a recipe based on a user prompt or search query.
 */
export const generateRecipe = async (prompt: string, dietary?: string): Promise<Recipe> => {
  const model = "gemini-2.5-flash";
  
  let userPrompt = `Generate a detailed, authentic Desi (Indian/South Asian) recipe for: "${prompt}".`;
  if (dietary && dietary !== 'All') {
    userPrompt += ` The recipe MUST be ${dietary}.`;
  }
  
  // Create a strict JSON response
  const response = await ai.models.generateContent({
    model,
    contents: userPrompt,
    config: {
      systemInstruction: "You are a master chef specializing in Indian, Pakistani, and Bangladeshi cuisine. Provide authentic, flavorful recipes with clear instructions. Classify the recipe into one of these categories: 'Appetizer', 'Main Course', 'Dessert', 'Beverage', 'Street Food'. Return ONLY valid JSON.",
      responseMimeType: "application/json",
      responseSchema: RECIPE_SCHEMA,
      temperature: 0.7,
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from Gemini");

  try {
    const data = JSON.parse(text);
    return {
      ...data,
      id: crypto.randomUUID(),
      isGenerated: true,
      // Default placeholder until image is generated
      imageUrl: `https://picsum.photos/seed/${encodeURIComponent(data.title)}/800/600`
    };
  } catch (e) {
    console.error("Failed to parse recipe JSON", e);
    throw new Error("Failed to generate a valid recipe format.");
  }
};

/**
 * Suggests a list of recipes based on vague input (e.g., "chicken dinner").
 */
export const suggestRecipes = async (query: string, categoryFilter?: string): Promise<Partial<Recipe>[]> => {
    const model = "gemini-2.5-flash";
    let prompt = `Suggest 4 popular Desi dishes matching keywords/ingredients/cuisine: "${query}".`;
    
    if (categoryFilter && categoryFilter !== 'All') {
        prompt += ` The dishes MUST be in the category: ${categoryFilter}.`;
    }

    prompt += ` Return a JSON array of objects with 'title', 'description', 'cuisine', 'category', and 'difficulty'. Valid categories are 'Appetizer', 'Main Course', 'Dessert', 'Beverage', 'Street Food'.`;

    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        description: { type: Type.STRING },
                        cuisine: { type: Type.STRING },
                        category: { type: Type.STRING, enum: ['Appetizer', 'Main Course', 'Dessert', 'Beverage', 'Street Food'] },
                        difficulty: { type: Type.STRING }
                    }
                }
            }
        }
    });
    
    const text = response.text;
    if(!text) return [];
    try {
        const list = JSON.parse(text);
        return list.map((item: any) => ({
            ...item,
            id: crypto.randomUUID(),
            imageUrl: `https://picsum.photos/seed/${encodeURIComponent(item.title)}/400/300`
        }));
    } catch (e) {
        return [];
    }
}

/**
 * Generates a photorealistic image for a recipe.
 */
export const generateRecipeImage = async (recipeTitle: string, recipeDescription: string): Promise<string> => {
  const model = "gemini-2.5-flash-image"; // Efficient image generation
  
  const prompt = `A professional, high-resolution, appetizing food photography shot of ${recipeTitle}: ${recipeDescription}. Soft lighting, rustic Indian table setting with spices in background, photorealistic, 4k.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        // Using generateContent for nano banana/flash-image models as per guidelines
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/jpeg;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data returned");
  } catch (error) {
    console.error("Image generation failed:", error);
    // Fallback to a different placeholder seed if generation fails
    return `https://picsum.photos/seed/${crypto.randomUUID()}/800/600`;
  }
};