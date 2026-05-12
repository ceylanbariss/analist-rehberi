import { Timestamp } from "firebase/firestore";

export type AdminRole = "member" | "admin" | "super_admin";

// ── Artefact Types ─────────────────────────────────────────────────────────

export type ArtefactType =
  | "jira"
  | "incident"
  | "meeting"
  | "email"
  | "uat"
  | "requirement"
  | "bug";

export interface ArtefactComment {
  author: string;
  role?: string;
  date: string;
  text: string;
}

export interface ArtefactTimelineEvent {
  time: string;
  event: string;
}

export interface ArtefactActionItem {
  item: string;
  owner: string;
  due: string;
  done: boolean;
}

export interface ArtefactAttendee {
  name: string;
  role: string;
  present: boolean;
  note?: string;
}

export interface ArtefactTestCase {
  id: string;
  description: string;
  expected: string;
  actual: string;
  status: "Pass" | "Fail";
}

export interface ArtefactReply {
  from: string;
  date: string;
  body: string;
}

export interface JiraArtefact {
  id: string;
  type: "jira";
  title: string;
  metadata: {
    jiraId: string;
    status: string;
    priority: string;
    reporter: string;
    assignee: string;
    sprint?: string;
    storyPoints?: number;
    labels?: string[];
    created: string;
    updated: string;
  };
  content: {
    description: string;
    acceptanceCriteria: string[];
    comments?: ArtefactComment[];
  };
}

export interface IncidentArtefact {
  id: string;
  type: "incident";
  title: string;
  metadata: {
    incidentId: string;
    severity: string;
    status: string;
    reportedBy: string;
    affectedUsers?: string;
    startTime: string;
    resolvedTime?: string;
    duration?: string;
  };
  content: {
    summary: string;
    timeline: ArtefactTimelineEvent[];
    impact: string;
    rootCause: string;
    preventionMeasures: string[];
  };
}

export interface MeetingArtefact {
  id: string;
  type: "meeting";
  title: string;
  metadata: {
    date: string;
    location?: string;
    organizer: string;
    facilitator?: string;
  };
  content: {
    attendees: ArtefactAttendee[];
    agenda: string[];
    notes: string;
    actionItems: ArtefactActionItem[];
  };
}

export interface EmailArtefact {
  id: string;
  type: "email";
  title: string;
  metadata: {
    from: string;
    to: string;
    subject: string;
    date: string;
  };
  content: {
    body: string;
    replies?: ArtefactReply[];
  };
}

export interface UATArtefact {
  id: string;
  type: "uat";
  title: string;
  metadata: {
    testId: string;
    version: string;
    tester: string;
    date: string;
    environment: string;
    status: string;
  };
  content: {
    testCases: ArtefactTestCase[];
    overallVerdict: "Approved" | "Rejected";
    comments?: string;
  };
}

export interface RequirementArtefact {
  id: string;
  type: "requirement";
  title: string;
  metadata: {
    reqId: string;
    author: string;
    date: string;
    status: string;
  };
  content: {
    description: string;
    acceptanceCriteria: string[];
    dependencies?: string[];
  };
}

export interface BugArtefact {
  id: string;
  type: "bug";
  title: string;
  metadata: {
    bugId: string;
    severity: string;
    status: string;
    reporter: string;
    assignee?: string;
    date: string;
    environment: string;
  };
  content: {
    stepsToReproduce: string[];
    expected: string;
    actual: string;
    additionalInfo?: string;
  };
}

export type Artefact =
  | JiraArtefact
  | IncidentArtefact
  | MeetingArtefact
  | EmailArtefact
  | UATArtefact
  | RequirementArtefact
  | BugArtefact;

export function createEmptyArtefact(type: ArtefactType): Artefact {
  const id = crypto.randomUUID();
  switch (type) {
    case "jira":
      return {
        id,
        type,
        title: "",
        metadata: {
          jiraId: "",
          status: "To Do",
          priority: "Medium",
          reporter: "",
          assignee: "",
          sprint: "",
          storyPoints: 0,
          labels: [],
          created: "",
          updated: "",
        },
        content: { description: "", acceptanceCriteria: [], comments: [] },
      };
    case "incident":
      return {
        id,
        type,
        title: "",
        metadata: {
          incidentId: "",
          severity: "P2 — Yüksek",
          status: "Açık",
          reportedBy: "",
          affectedUsers: "",
          startTime: "",
          resolvedTime: "",
          duration: "",
        },
        content: { summary: "", timeline: [], impact: "", rootCause: "", preventionMeasures: [] },
      };
    case "meeting":
      return {
        id,
        type,
        title: "",
        metadata: { date: "", location: "", organizer: "", facilitator: "" },
        content: { attendees: [], agenda: [], notes: "", actionItems: [] },
      };
    case "email":
      return {
        id,
        type,
        title: "",
        metadata: { from: "", to: "", subject: "", date: "" },
        content: { body: "", replies: [] },
      };
    case "uat":
      return {
        id,
        type,
        title: "",
        metadata: {
          testId: "",
          version: "",
          tester: "",
          date: "",
          environment: "",
          status: "In Review",
        },
        content: { testCases: [], overallVerdict: "Rejected", comments: "" },
      };
    case "requirement":
      return {
        id,
        type,
        title: "",
        metadata: { reqId: "", author: "", date: "", status: "Draft" },
        content: { description: "", acceptanceCriteria: [], dependencies: [] },
      };
    case "bug":
      return {
        id,
        type,
        title: "",
        metadata: {
          bugId: "",
          severity: "Medium",
          status: "Open",
          reporter: "",
          assignee: "",
          date: "",
          environment: "",
        },
        content: { stepsToReproduce: [], expected: "", actual: "", additionalInfo: "" },
      };
  }
}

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
  documents?: Artefact[];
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
  thumbnailUrl?: string;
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
    documents: [],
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
