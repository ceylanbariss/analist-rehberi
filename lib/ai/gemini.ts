import type { NPC } from "@/lib/npcs";
import { buildNPCPrompt, type NPCPromptContext } from "./prompts";

export interface NPCResponseOptions {
  level?: "stajyer" | "mid" | "senior";
  knowledge?: string;
  virtualTime?: string;
  deadline?: string;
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
  const { generateText } = await import("./generate");
  const prompt = buildNPCPrompt(options as NPCPromptContext);
  return generateText(prompt, { temperature: 0.9, maxOutputTokens: 2048, topP: 0.92 });
}
