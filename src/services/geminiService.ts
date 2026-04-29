import { GoogleGenerativeAI } from "@google/generative-ai";

export async function* streamAIAnalysis(
  apiKey: string,
  systemPrompt: string,
  userPrompt: string
) {
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: systemPrompt,
    });

    const result = await model.generateContentStream(userPrompt);

    for await (const chunk of result.stream) {
      const chunkText = chunk.text();
      yield chunkText;
    }
  } catch (error) {
    console.error("AI Analysis Error:", error);
    throw error;
  }
}
