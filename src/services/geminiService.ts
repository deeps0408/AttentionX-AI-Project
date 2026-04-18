import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { ViralMoment } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeVideo(videoBase64: string, mimeType: string): Promise<ViralMoment[]> {
  const model = "gemini-3.1-flash-lite-preview";
  
  const prompt = `
    Identify the top 5 most engaging viral moments from this video for TikTok/Reels/Shorts.
    For each, provide: startTime, endTime, title, reason (why viral), hook line, caption, hashtags, and viralScore (0-100).
    Durations should be 15-60s. Return as JSON array.
  `;

  const response = await ai.models.generateContent({
    model: model,
    contents: [
      {
        parts: [
          { text: prompt },
          { inlineData: { data: videoBase64, mimeType } }
        ]
      }
    ],
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            startTime: { type: Type.NUMBER },
            endTime: { type: Type.NUMBER },
            title: { type: Type.STRING },
            reason: { type: Type.STRING },
            hook: { type: Type.STRING },
            caption: { type: Type.STRING },
            hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
            viralScore: { type: Type.NUMBER }
          },
          required: ["startTime", "endTime", "title", "reason", "hook", "caption", "hashtags", "viralScore"]
        }
      }
    }
  });

  const moments = JSON.parse(response.text || "[]") as any[];
  return moments.map((m, index) => ({
    ...m,
    id: `moment-${index}`,
    duration: m.endTime - m.startTime
  }));
}
