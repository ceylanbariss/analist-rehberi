import { z } from "zod";

const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;
const slugRegex = /^[a-z0-9-]+$/;

// ── Artefact support schemas ─────────────────────────────────────────────

const ArtefactCommentSchema = z.object({
  author: z.string().min(1, "author zorunludur"),
  role: z.string().optional(),
  date: z.string().min(1, "date zorunludur"),
  text: z.string().min(1, "text zorunludur"),
});

const ArtefactTimelineEventSchema = z.object({
  time: z.string().min(1, "time zorunludur"),
  event: z.string().min(1, "event zorunludur"),
});

const ArtefactActionItemSchema = z.object({
  item: z.string().min(1, "item zorunludur"),
  owner: z.string().min(1, "owner zorunludur"),
  due: z.string().min(1, "due zorunludur"),
  done: z.boolean().default(false),
});

const ArtefactAttendeeSchema = z.object({
  name: z.string().min(1, "name zorunludur"),
  role: z.string().min(1, "role zorunludur"),
  present: z.boolean().default(false),
  note: z.string().optional(),
});

const ArtefactTestCaseSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  description: z.string().min(1, "description zorunludur"),
  expected: z.string().min(1, "expected zorunludur"),
  actual: z.string().min(1, "actual zorunludur"),
  status: z.enum(["Pass", "Fail"]).default("Fail"),
});

const ArtefactReplySchema = z.object({
  from: z.string().min(1, "from zorunludur"),
  date: z.string().min(1, "date zorunludur"),
  body: z.string().min(1, "body zorunludur"),
});

// labels: hem string[] hem virgüllü string kabul edilir
const labelsSchema = z.preprocess(
  (v) =>
    typeof v === "string"
      ? v
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : v,
  z.array(z.string()).optional().default([])
);

// ── Artefact discriminated union ─────────────────────────────────────────

const JiraArtefactSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  type: z.literal("jira"),
  title: z.string().min(1, "title zorunludur"),
  metadata: z.object({
    jiraId: z.string().default(""),
    status: z.string().default("To Do"),
    priority: z.string().default("Medium"),
    reporter: z.string().default(""),
    assignee: z.string().default(""),
    sprint: z.string().optional(),
    storyPoints: z.number().nonnegative().optional(),
    labels: labelsSchema,
    created: z.string().default(""),
    updated: z.string().default(""),
  }),
  content: z.object({
    description: z.string().default(""),
    acceptanceCriteria: z.array(z.string()).default([]),
    comments: z.array(ArtefactCommentSchema).optional().default([]),
  }),
});

const IncidentArtefactSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  type: z.literal("incident"),
  title: z.string().min(1, "title zorunludur"),
  metadata: z.object({
    incidentId: z.string().default(""),
    severity: z.string().default("P2 — Yüksek"),
    status: z.string().default("Açık"),
    reportedBy: z.string().default(""),
    affectedUsers: z.string().optional(),
    startTime: z.string().default(""),
    resolvedTime: z.string().optional(),
    duration: z.string().optional(),
  }),
  content: z.object({
    summary: z.string().default(""),
    timeline: z.array(ArtefactTimelineEventSchema).default([]),
    impact: z.string().default(""),
    rootCause: z.string().default(""),
    preventionMeasures: z.array(z.string()).default([]),
  }),
});

const MeetingArtefactSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  type: z.literal("meeting"),
  title: z.string().min(1, "title zorunludur"),
  metadata: z.object({
    date: z.string().default(""),
    location: z.string().optional(),
    organizer: z.string().default(""),
    facilitator: z.string().optional(),
  }),
  content: z.object({
    attendees: z.array(ArtefactAttendeeSchema).default([]),
    agenda: z.array(z.string()).default([]),
    notes: z.string().default(""),
    actionItems: z.array(ArtefactActionItemSchema).default([]),
  }),
});

const EmailArtefactSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  type: z.literal("email"),
  title: z.string().min(1, "title zorunludur"),
  metadata: z.object({
    from: z.string().default(""),
    to: z.string().default(""),
    subject: z.string().default(""),
    date: z.string().default(""),
  }),
  content: z.object({
    body: z.string().default(""),
    replies: z.array(ArtefactReplySchema).optional().default([]),
  }),
});

const UATArtefactSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  type: z.literal("uat"),
  title: z.string().min(1, "title zorunludur"),
  metadata: z.object({
    testId: z.string().default(""),
    version: z.string().default(""),
    tester: z.string().default(""),
    date: z.string().default(""),
    environment: z.string().default(""),
    status: z.string().default("In Review"),
  }),
  content: z.object({
    testCases: z.array(ArtefactTestCaseSchema).default([]),
    overallVerdict: z.enum(["Approved", "Rejected"]).default("Rejected"),
    comments: z.string().optional(),
  }),
});

const RequirementArtefactSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  type: z.literal("requirement"),
  title: z.string().min(1, "title zorunludur"),
  metadata: z.object({
    reqId: z.string().default(""),
    author: z.string().default(""),
    date: z.string().default(""),
    status: z.string().default("Draft"),
  }),
  content: z.object({
    description: z.string().default(""),
    acceptanceCriteria: z.array(z.string()).default([]),
    dependencies: z.array(z.string()).optional().default([]),
  }),
});

const BugArtefactSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  type: z.literal("bug"),
  title: z.string().min(1, "title zorunludur"),
  metadata: z.object({
    bugId: z.string().default(""),
    severity: z.string().default("Medium"),
    status: z.string().default("Open"),
    reporter: z.string().default(""),
    assignee: z.string().optional(),
    date: z.string().default(""),
    environment: z.string().default(""),
  }),
  content: z.object({
    stepsToReproduce: z.array(z.string()).default([]),
    expected: z.string().default(""),
    actual: z.string().default(""),
    additionalInfo: z.string().optional(),
  }),
});

const ArtefactSchema = z.discriminatedUnion("type", [
  JiraArtefactSchema,
  IncidentArtefactSchema,
  MeetingArtefactSchema,
  EmailArtefactSchema,
  UATArtefactSchema,
  RequirementArtefactSchema,
  BugArtefactSchema,
]);

// ── TimelineBlock — type-specific required content fields ────────────────
//   email          : subject + body required
//   slack_message  : body required
//   meeting_request: meetingTopic + body required
//   document       : documentType + body required
//   system_alert   : alertLevel + body required
//   task           : body required

const BlockContentSchema = z.object({
  npcId: z.string().optional(),
  subject: z.string().optional(),
  body: z.string().min(1, "content.body zorunludur"),
  attachments: z.array(z.string()).optional().default([]),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  requiresResponse: z.boolean().optional().default(false),
  responsePrompt: z.string().optional(),
  alertLevel: z.enum(["info", "warning", "critical"]).optional(),
  documentType: z.string().optional(),
  meetingTopic: z.string().optional(),
  proposedTime: z.string().optional(),
  taskDeadline: z.string().optional(),
});

const TimelineBlockSchema = z
  .object({
    id: z.string().default(() => crypto.randomUUID()),
    type: z.enum(["email", "slack_message", "meeting_request", "document", "system_alert", "task"]),
    order: z.number().int().nonnegative().default(0),
    triggerDelay: z.number().nonnegative().default(30),
    collapsed: z.boolean().optional().default(false),
    content: BlockContentSchema,
  })
  .superRefine((block, ctx) => {
    const c = block.content;
    switch (block.type) {
      case "email":
        if (!c.subject?.trim())
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["content", "subject"],
            message: "email bloğunda 'subject' (konu) zorunludur",
          });
        break;
      case "meeting_request":
        if (!c.meetingTopic?.trim())
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["content", "meetingTopic"],
            message: "meeting_request bloğunda 'meetingTopic' (toplantı konusu) zorunludur",
          });
        break;
      case "document":
        if (!c.documentType?.trim())
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["content", "documentType"],
            message:
              "document bloğunda 'documentType' zorunludur (rapor|tablo|grafik|email-zinciri)",
          });
        break;
      case "system_alert":
        if (!c.alertLevel)
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["content", "alertLevel"],
            message: "system_alert bloğunda 'alertLevel' (info|warning|critical) zorunludur",
          });
        break;
    }
  });

// ── Deliverable ──────────────────────────────────────────────────────────

const DeliverableOptionSchema = z.object({
  label: z.string().min(1, "label zorunludur"),
  text: z.string().min(1, "text zorunludur"),
  correct: z.boolean().default(false),
});

const DeliverableSchema = z
  .object({
    type: z.enum(["multiple_choice", "short_text", "long_text", "rich_text"]).default("long_text"),
    title: z.string().default(""),
    description: z.string().default(""),
    wordLimit: z
      .object({
        min: z.number().int().nonnegative().default(0),
        max: z.number().int().positive().default(500),
      })
      .optional(),
    options: z.array(DeliverableOptionSchema).optional().default([]),
    template: z.string().optional(),
  })
  .default({ type: "long_text" as const, title: "", description: "", options: [] });

// ── PressureEvent ────────────────────────────────────────────────────────

const PressureEventOptionSchema = z.object({
  label: z.string().min(1, "label zorunludur"),
  action: z.string().min(1, "action zorunludur"),
});

const PressureEventSchema = z
  .object({
    triggerAt: z.number().int().min(10).max(90).default(50),
    title: z.string().default(""),
    description: z.string().default(""),
    npcId: z.string().default(""),
    timeLimit: z.number().int().nonnegative().default(0),
    options: z.array(PressureEventOptionSchema).default([]),
  })
  .default({ triggerAt: 50, title: "", description: "", npcId: "", timeLimit: 0, options: [] });

// ── LevelContent ─────────────────────────────────────────────────────────

const LevelContentSchema = z.object({
  briefing: z.string().default(""),
  objective: z.string().default(""),
  blocks: z.array(TimelineBlockSchema).default([]),
  deliverable: DeliverableSchema,
  pressureEvent: PressureEventSchema,
  documents: z.array(ArtefactSchema).optional().default([]),
});

// ── NPC ──────────────────────────────────────────────────────────────────

const ScenarioNPCSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  name: z.string().min(1, "NPC name zorunludur"),
  role: z.string().min(1, "NPC role zorunludur"),
  personality: z.string().default(""),
  tone: z.string().default(""),
  typicalPhrases: z.array(z.string()).default([]),
  systemPrompt: z.string().default(""),
  avatar: z
    .object({
      initials: z.string().max(2).default(""),
      color: z.string().default("#32533B"),
    })
    .default({ initials: "", color: "#32533B" }),
});

// ── AI Config ────────────────────────────────────────────────────────────

const EvaluationCriterionSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  name: z.string().min(1, "name zorunludur"),
  description: z.string().default(""),
  weight: z.number().int().min(0).max(100),
  maxScore: z.number().int().min(1).max(100).default(10),
});

const AIConfigSchema = z
  .object({
    evaluationPrompt: z.string().default(""),
    evaluationCriteria: z.array(EvaluationCriterionSchema).default([]),
  })
  .default({ evaluationPrompt: "", evaluationCriteria: [] });

// ── Company & Duration ───────────────────────────────────────────────────

const ScenarioCompanySchema = z
  .object({
    name: z.string().default(""),
    size: z.string().default(""),
    description: z.string().default(""),
  })
  .default({ name: "", size: "", description: "" });

const EstimatedDurationSchema = z
  .object({
    stajyer: z.number().int().min(5).max(180).default(30),
    mid: z.number().int().min(5).max(180).default(45),
    senior: z.number().int().min(5).max(180).default(60),
  })
  .default({ stajyer: 30, mid: 45, senior: 60 });

// ── Exported known keys (used to detect unknown fields) ──────────────────

export const IMPORT_SCHEMA_KNOWN_KEYS = new Set([
  "id",
  "title",
  "slug",
  "sector",
  "company",
  "description",
  "thumbnailColor",
  "difficulty",
  "estimatedDuration",
  "npcs",
  "levels",
  "aiConfig",
  "status",
  // Ignored system fields (accepted but stripped)
  "createdBy",
  "createdAt",
  "updatedAt",
  "publishedAt",
  "version",
]);

const IGNORED_SYSTEM_FIELDS = new Set([
  "createdBy",
  "createdAt",
  "updatedAt",
  "publishedAt",
  "version",
]);

// ── Main import schema ───────────────────────────────────────────────────

export const ImportScenarioSchema = z
  .object({
    id: z.string().optional(),

    title: z.string().min(1, "title zorunludur"),
    slug: z
      .string()
      .regex(slugRegex, "Slug yalnızca küçük harf, rakam ve tire içerebilir (a-z, 0-9, -)")
      .optional(),
    sector: z.string().min(1, "sector zorunludur"),
    difficulty: z.enum(["kolay", "orta", "zor"], {
      error: "difficulty 'kolay', 'orta' veya 'zor' olmalıdır",
    }),

    description: z.string().max(300, "description en fazla 300 karakter olabilir").default(""),
    thumbnailColor: z
      .string()
      .regex(hexColorRegex, "thumbnailColor geçerli bir hex renk olmalıdır (#RRGGBB)")
      .default("#32533B"),
    status: z.enum(["draft", "review", "published", "archived"]).default("draft"),

    company: ScenarioCompanySchema,
    estimatedDuration: EstimatedDurationSchema,
    npcs: z.array(ScenarioNPCSchema).default([]),
    levels: z.object({
      stajyer: LevelContentSchema,
      mid: LevelContentSchema,
      senior: LevelContentSchema,
    }),
    aiConfig: AIConfigSchema,
  })
  .superRefine((data, ctx) => {
    // ERROR: kriter ağırlıkları 100'e eşit olmalı
    const criteria = data.aiConfig?.evaluationCriteria ?? [];
    if (criteria.length > 0) {
      const total = criteria.reduce((sum, c) => sum + (c.weight ?? 0), 0);
      if (total !== 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Değerlendirme kriterleri ağırlık toplamı 100 olmalıdır (mevcut: ${total})`,
          path: ["aiConfig", "evaluationCriteria"],
        });
      }
    }
  });

export type ImportScenarioPayload = z.infer<typeof ImportScenarioSchema>;

// ── Validation result types ──────────────────────────────────────────────

export interface ValidationIssue {
  path: string;
  message: string;
  severity: "error" | "warning";
}

export interface ScenarioValidationResult {
  index: number;
  rawTitle?: string;
  rawSlug?: string;
  canImport: boolean;
  issues: ValidationIssue[];
  parsed?: ImportScenarioPayload;
}

export interface BatchValidationResult {
  scenarios: ScenarioValidationResult[];
  hasErrors: boolean;
  hasImportable: boolean;
}

export interface ImportItemResult {
  title: string;
  slug: string;
  status: "success" | "overwritten" | "error";
  message?: string;
  firestoreId?: string;
}

// ── Main validation function ─────────────────────────────────────────────

export function validateScenarioData(rawItems: unknown[]): BatchValidationResult {
  const scenarios: ScenarioValidationResult[] = rawItems.map((raw, index) => {
    const issues: ValidationIssue[] = [];
    const rawObj = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;

    const rawTitle = typeof rawObj.title === "string" ? rawObj.title : undefined;
    const rawSlug = typeof rawObj.slug === "string" ? rawObj.slug : undefined;

    // Detect unknown fields (warning)
    for (const key of Object.keys(rawObj)) {
      if (!IMPORT_SCHEMA_KNOWN_KEYS.has(key)) {
        issues.push({
          path: key,
          message: `Bilinmeyen alan '${key}' görmezden gelindi`,
          severity: "warning",
        });
      }
    }

    // Strip system fields before passing to schema
    const stripped: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(rawObj)) {
      if (!IGNORED_SYSTEM_FIELDS.has(k)) stripped[k] = v;
    }

    const result = ImportScenarioSchema.safeParse(stripped);

    if (!result.success) {
      for (const issue of result.error.issues) {
        issues.push({
          path: issue.path.join("."),
          message: issue.message,
          severity: "error",
        });
      }
      return { index, rawTitle, rawSlug, canImport: false, issues };
    }

    // WARNING: NPC sayısı < 2
    if (result.data.npcs.length < 2) {
      issues.push({
        path: "npcs",
        message: `NPC sayısı ${result.data.npcs.length} — simülasyon için en az 2 NPC önerilir`,
        severity: "warning",
      });
    }

    return { index, rawTitle, rawSlug, canImport: true, issues, parsed: result.data };
  });

  return {
    scenarios,
    hasErrors: scenarios.some((s) => !s.canImport),
    hasImportable: scenarios.some((s) => s.canImport),
  };
}

export function parseJSONInput(text: string): { items?: unknown[]; error?: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    return { error: `JSON parse hatası: ${(e as Error).message}` };
  }
  const items = Array.isArray(raw) ? raw : [raw];
  return { items };
}
