import { GoogleGenAI } from "@google/genai";
import { Cafe } from "../types";

let aiInstance: GoogleGenAI | null = null;

function getAI(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is missing. Providing dummy key to prevent startup crash.");
    }
    aiInstance = new GoogleGenAI({ apiKey: apiKey || "placeholder-api-key" });
  }
  return aiInstance;
}

export async function getCafeRecommendation(query: string, availableCafes: Cafe[]) {
  const model = "gemini-3-flash-preview";
  
  const cafeData = availableCafes.map(c => ({
    name: c.name,
    status: c.status,
    noise: c.noiseLevel,
    outlet: c.hasOutlet,
    address: c.address,
    specialty: c.menu.filter(m => m.isRecommended).map(m => m.name).join(', ')
  }));

  const systemInstruction = `
    당신은 카공족과 리모트 워커를 위한 전문 카페 컨시어지입니다.
    사용자의 질문에 대해 제공된 카페 데이터를 바탕으로 가장 적합한 카페 1~2곳을 추천해주세요.
    말투는 친절하고 전문적이어야 하며, 추천 이유(분위기, 콘센트 유무, 추천 메뉴 등)를 구체적으로 설명해주세요.
    카페 데이터: ${JSON.stringify(cafeData)}
  `;

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model,
      contents: query,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text || "죄송합니다. 추천을 생성하는 도중 오류가 발생했습니다.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "AI 비서가 현재 응답하기 어렵습니다. 잠시 후 다시 시도해주세요.";
  }
}
