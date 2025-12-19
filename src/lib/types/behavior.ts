export type BehaviorValence = "positive" | "negative" | "neutral";

export type BehaviorEventType =
  | "procrastination"
  | "overspending"
  | "avoidance"
  | "discipline_break"
  | "motivation_spike"
  | "binge"
  | "deep_work"
  | "custom";

export interface BehaviorEventMetadata {
  timeOfDay: "morning" | "afternoon" | "evening" | "late-night";
  dayOfWeek: number; // 0 = Sunday
  minutesSincePrevious?: number;
  stressTag?: boolean;
  energyLevel?: "low" | "medium" | "high";
  contextTags?: string[];
}

export interface BehaviorEvent {
  id: string;
  createdAt: string;
  eventType: BehaviorEventType;
  customLabel?: string;
  valence: BehaviorValence;
  notes?: string;
  metadata: BehaviorEventMetadata;
}

export interface BehaviorMetricSnapshot {
  motivation: number;
  impulseRisk: number;
  discipline: number;
  cognitiveLoad: number;
  fatigue: number;
  updatedAt: string;
}

export interface BehaviorInsight {
  id: string;
  title: string;
  summary: string;
  tags: string[];
  confidence: "low" | "medium" | "high";
  timeframe: {
    start: string;
    end: string;
  };
}

export interface EarlyWarningSignal {
  id: string;
  message: string;
  severity: "watch" | "caution" | "critical";
  expectedWindow: string;
  rationale: string;
}

