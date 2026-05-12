import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import type { NPC } from "@/lib/npcs";
import { buildNPCPrompt, type NPCPromptContext } from "./prompts";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? "");

const safetySettings = [
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
];

export interface NPCResponseOptions {
  npc: NPC;
  scenarioTitle: string;
  scenarioContext: string;
  currentLevel: number;
  totalLevels: number;
  pressureActive: boolean;
  conversationHistory: Array<{ role: "user" | "npc"; content: string }>;
  userMessage: string;
}

export async function generateNPCResponse(options: NPCResponseOptions): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    safetySettings,
    generationConfig: {
      temperature: 0.85,
      maxOutputTokens: 1024,
      topP: 0.9,
    },
  });

  const prompt = buildNPCPrompt(options as NPCPromptContext);
  const result = await model.generateContent(prompt);
  const response = result.response;
  return response.text();
}

export async function* generateNPCResponseStream(
  options: NPCResponseOptions
): AsyncGenerator<string> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    safetySettings,
    generationConfig: {
      temperature: 0.85,
      maxOutputTokens: 1024,
      topP: 0.9,
    },
  });

  const prompt = buildNPCPrompt(options as NPCPromptContext);
  const result = await model.generateContentStream(prompt);

  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) yield text;
  }
}
