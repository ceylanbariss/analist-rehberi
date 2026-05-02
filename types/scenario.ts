export type NPCId = "ahmet-pm" | "selin-dev" | "mert-data" | "hakan-musteri";

export type ScenarioId = "fintech-reporting" | "ecommerce-returns" | "health-appointment";

export type Level = "stajyer" | "mid" | "senior";

export type MessageType = "email" | "instant" | "meeting-request";

export interface Email {
  id: string;
  from: NPCId;
  subject: string;
  body: string;
  timestamp: string; // sanal saat: "09:15"
  type: MessageType;
}

export interface MultipleChoiceOption {
  id: string;
  text: string;
  feedback: string; // Seçim sonrası mini feedback
  score_impact: {
    analitik: number;
    paydas: number;
    oncelik: number;
    iletisim: number;
  };
}

export interface MultipleChoiceTask {
  kind: "multiple-choice";
  question: string;
  options: MultipleChoiceOption[];
}

export interface FreeTextTask {
  kind: "free-text";
  prompt: string;
  min_words: number;
  max_words: number;
  template_hint?: string;
}

export interface DeliverableTask {
  kind: "deliverable";
  title: string;
  description: string;
  sections: {
    id: string;
    label: string;
    placeholder: string;
    required: boolean;
  }[];
  template?: string;
}

export type Task = MultipleChoiceTask | FreeTextTask | DeliverableTask;

export type PressureEventType = "angry-client" | "scope-change" | "technical-blocker";

export interface PressureEvent {
  id: string;
  type: PressureEventType;
  trigger_at_percent: number; // Görevin yüzde kaçında tetiklenir
  from: NPCId;
  subject: string;
  body: string;
  response_options?: MultipleChoiceOption[]; // stajyer seviyesinde seçenek
}

export interface DeliverableSpec {
  type: "multiple-choice-summary" | "short-report" | "full-brd";
  description: string;
  evaluation_criteria: string[];
}

export interface ScenarioLevel {
  morning_emails: Email[];
  main_task: Task;
  pressure_event: PressureEvent;
  deliverable: DeliverableSpec;
  duration_minutes: number;
  context_brief: string; // Senaryo giriş metni
}

export interface Scenario {
  id: ScenarioId;
  title: string;
  company: {
    name: string;
    sector: string;
    size: string;
    description: string;
  };
  description: string;
  npcs: NPCId[];
  difficulty_levels: {
    stajyer: ScenarioLevel;
    mid: ScenarioLevel;
    senior: ScenarioLevel;
  };
}

// Değerlendirme metrikleri
export interface EvaluationMetrics {
  analitik: number; // 0–10: Analitik düşünme ve problem çözme
  paydas: number; // 0–10: Paydaş yönetimi ve iletişim
  oncelik: number; // 0–10: Önceliklendirme ve karar verme
  iletisim: number; // 0–10: Yazılı iletişim kalitesi
}

export interface EvaluationResult {
  metrics: EvaluationMetrics;
  overall_score: number; // 0–100
  grade: "A" | "B" | "C" | "D";
  overall_feedback: string;
  strengths: string[];
  improvements: string[];
  key_insights: string[];
}
