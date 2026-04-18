import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function transcribeAudio(base64Audio: string, mimeType: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: "Transcribe this audio accurately. Only return the transcription, nothing else." },
            { inlineData: { data: base64Audio, mimeType: mimeType } }
          ]
        }
      ]
    });

    return response.text || "No speech detected.";
  } catch (error: any) {
    console.error("Transcription error", error);
    throw new Error(`Transcription failed: ${error.message}`);
  }
}
