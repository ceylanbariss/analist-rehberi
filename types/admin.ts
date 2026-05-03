import { Timestamp } from "firebase/firestore";

export type AdminRole = "admin" | "contributor" | "viewer";

export type ScenarioStatus = "draft" | "review" | "published" | "archived";

export type ScenarioDifficulty = "kolay" | "orta" | "zor";

export type BlockType =
  | "email"
  | "slack_message"
  | "meeting_request"
  | "document"
  | "system_alert"
  | "task";

export type DeliverableType = "multiple_choice" | "short_text" | "long_text" | "rich_text";

export type BlockPriority = "low" | "medium" | "high" | "urgent";

export type AlertLevel = "info" | "warning" | "critical";

export interface EvaluationCriterion {
  id: string;
  name: string;
  description: string;
  weight: number;
  maxScore: number;
}

export interface TimelineBlock {
  id: string;
  type: BlockType;
  order: number;
  triggerDelay: number;
  collapsed?: boolean;
  content: {
    npcId?: string;
    subject?: string;
    body: string;
    attachments?: string[];
    priority?: BlockPriority;
    requiresResponse?: boolean;
    responsePrompt?: string;
    alertLevel?: AlertLevel;
    documentType?: string;
    meetingTopic?: string;
    proposedTime?: string;
    taskDeadline?: string;
  };
}

export interface DeliverableOption {
  label: string;
  text: string;
  correct: boolean;
}

export interface Deliverable {
  type: DeliverableType;
  title: string;
  description: string;
  wordLimit?: { min: number; max: number };
  options?: DeliverableOption[];
  template?: string;
}

export interface PressureEventOption {
  label: string;
  action: string;
}

export interface PressureEvent {
  triggerAt: number;
  title: string;
  description: string;
  npcId: string;
  timeLimit: number;
  options: PressureEventOption[];
}

export interface LevelContent {
  briefing: string;
  objective: string;
  blocks: TimelineBlock[];
  deliverable: Deliverable;
  pressureEvent: PressureEvent;
}

export interface ScenarioNPC {
  id: string;
  name: string;
  role: string;
  personality: string;
  tone: string;
  typicalPhrases: string[];
  systemPrompt: string;
  avatar: {
    initials: string;
    color: string;
  };
}

export interface ScenarioCompany {
  name: string;
  size: string;
  description: string;
}

export interface EstimatedDuration {
  stajyer: number;
  mid: number;
  senior: number;
}

export interface AIConfig {
  evaluationPrompt: string;
  evaluationCriteria: EvaluationCriterion[];
}

export interface AdminScenario {
  id: string;
  title: string;
  slug: string;
  sector: string;
  company: ScenarioCompany;
  description: string;
  thumbnailColor: string;
  difficulty: ScenarioDifficulty;
  estimatedDuration: EstimatedDuration;
  npcs: ScenarioNPC[];
  levels: {
    stajyer: LevelContent;
    mid: LevelContent;
    senior: LevelContent;
  };
  aiConfig: AIConfig;
  status: ScenarioStatus;
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  publishedAt: Timestamp | null;
  version: number;
}

export interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  createdAt: Timestamp;
  lastLogin: Timestamp;
}

export function createEmptyNPC(): ScenarioNPC {
  return {
    id: crypto.randomUUID(),
    name: "",
    role: "",
    personality: "",
    tone: "",
    typicalPhrases: [],
    systemPrompt: "",
    avatar: { initials: "", color: "#32533B" },
  };
}

export function createEmptyBlock(type: BlockType): TimelineBlock {
  return {
    id: crypto.randomUUID(),
    type,
    order: 0,
    triggerDelay: 30,
    collapsed: false,
    content: { body: "" },
  };
}

export function createEmptyLevelContent(): LevelContent {
  return {
    briefing: "",
    objective: "",
    blocks: [],
    deliverable: {
      type: "long_text",
      title: "",
      description: "",
    },
    pressureEvent: {
      triggerAt: 50,
      title: "",
      description: "",
      npcId: "",
      timeLimit: 0,
      options: [],
    },
  };
}

export function createEmptyScenario(): Omit<
  AdminScenario,
  "id" | "createdAt" | "updatedAt" | "publishedAt" | "createdBy"
> {
  return {
    title: "",
    slug: "",
    sector: "",
    company: { name: "", size: "", description: "" },
    description: "",
    thumbnailColor: "#32533B",
    difficulty: "orta",
    estimatedDuration: { stajyer: 30, mid: 45, senior: 60 },
    npcs: [],
    levels: {
      stajyer: createEmptyLevelContent(),
      mid: createEmptyLevelContent(),
      senior: createEmptyLevelContent(),
    },
    aiConfig: {
      evaluationPrompt: "",
      evaluationCriteria: [],
    },
    status: "draft",
    version: 1,
  };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}
