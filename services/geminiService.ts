import { GoogleGenAI, Type } from "@google/genai";
import { ParticleConfig } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateParticleTheme = async (description: string): Promise<ParticleConfig> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Create a configuration for a 3D particle system based on this description: "${description}".
      
      Determine the best shape, color, speed, and physics parameters to match the mood.
      - 'gravity' should be positive for falling down, negative for floating up, 0 for space.
      - 'spread' controls how wide the initial distribution is (1-10).
      - 'noiseStrength' controls turbulence (0-2).
      - 'speed' controls animation speed (0.1 - 2.0).
      - 'count' should be between 1000 and 5000.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            count: { type: Type.INTEGER },
            color: { type: Type.STRING, description: "Hex color code" },
            size: { type: Type.NUMBER },
            speed: { type: Type.NUMBER },
            spread: { type: Type.NUMBER },
            noiseStrength: { type: Type.NUMBER },
            shapeType: { type: Type.STRING, enum: ["circle", "star", "heart", "ring"] },
            gravity: { type: Type.NUMBER },
          },
          required: ["count", "color", "size", "speed", "spread", "noiseStrength", "shapeType", "gravity"],
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as ParticleConfig;
    }
    throw new Error("No response text");
  } catch (error) {
    console.error("Gemini generation failed:", error);
    // Fallback
    return {
      count: 2000,
      color: "#ffffff",
      size: 0.1,
      speed: 1,
      spread: 5,
      noiseStrength: 0.5,
      shapeType: "circle",
      gravity: 0,
    };
  }
};
