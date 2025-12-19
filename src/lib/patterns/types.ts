/**
 * Pattern Types for NeuroArc
 *
 * PURPOSE:
 * Defines types for temporal pattern aggregation, cognitive load calculation,
 * early warning detection, and weekly behavioral summaries.
 *
 * DESIGN PRINCIPLES:
 * - All outputs are confidence-aware
 * - No authoritative predictions - only probability-aware signals
 * - Explanations are always included
 * - Conservative bounds on all scores
 *
 * TODO: Longitudinal learning types (future prompt)
 * TODO: Personalization threshold types (future prompt)
 */

import type { InterpretedEmotion } from "../intelligence/types";

// =============================================================================
// AGGREGATION TYPES
// =============================================================================

/**
 * Aggregated signal for a specific emotion over time.
 */
export interface AggregatedSignal {
  /** The emotion being aggregated */
  emotion: InterpretedEmotion;
  /** Total count of this emotion in the analysis window */
  frequency: number;
  /** Density in recent period (events per day) */
  recentDensity: number;
  /** Confidence-weighted strength (0-1) */
  confidence: number;
}

/**
 * Time-of-day clustering result.
 */
export interface TimeCluster {
  /** Time period label */
  period: "morning" | "afternoon" | "evening" | "late-night";
  /** Hour range (e.g., "6-12") */
  hourRange: string;
  /** Emotions that cluster in this period */
  dominantEmotions: InterpretedEmotion[];
  /** Event count in this period */
  eventCount: number;
}

/**
 * Day-of-week pattern result.
 */
export interface DayPattern {
  /** Day of week (0 = Sunday) */
  dayOfWeek: number;
  /** Day name */
  dayName: string;
  /** Dominant emotion for this day */
  dominantEmotion: InterpretedEmotion | null;
  /** Event count on this day */
  eventCount: number;
}

/**
 * Complete aggregation result.
 */
export interface AggregationResult {
  /** Signals by emotion */
  signals: AggregatedSignal[];
  /** Time-of-day clusters */
  timeClusters: TimeCluster[];
  /** Day-of-week patterns */
  dayPatterns: DayPattern[];
  /** Human-readable pattern descriptions */
  descriptions: string[];
  /** Overall confidence in the aggregation */
  confidence: number;
  /** Analysis window in hours */
  windowHours: number;
  /** Total events analyzed */
  eventCount: number;
}

// =============================================================================
// COGNITIVE LOAD TYPES
// =============================================================================

/**
 * Result of cognitive load calculation.
 */
export interface CognitiveLoadResult {
  /** Normalized score (0-100, bounded) */
  score: number;
  /** Categorical level */
  level: "low" | "moderate" | "high";
  /** Plain-language list of contributing factors */
  contributors: string[];
  /** Confidence in the calculation */
  confidence: number;
  /** Human-readable explanation */
  explanation: string;
}

/**
 * Individual contributor to cognitive load.
 */
export interface LoadContributor {
  /** Factor name */
  factor: string;
  /** Weight applied (0-1) */
  weight: number;
  /** Raw value before weighting */
  rawValue: number;
  /** Contribution to final score */
  contribution: number;
}

// =============================================================================
// EARLY WARNING TYPES
// =============================================================================

/**
 * Types of early warnings the system can generate.
 */
export type WarningType = "impulse" | "burnout" | "discipline-drop";

/**
 * Severity levels for warnings.
 */
export type WarningSeverity = "low" | "medium" | "high";

/**
 * Early warning signal.
 */
export interface EarlyWarning {
  /** Type of risk detected */
  type: WarningType;
  /** Severity of the warning */
  severity: WarningSeverity;
  /** Human-readable explanation of why this warning was raised */
  explanation: string;
  /** Confidence in this warning (must be >= 0.7 to surface) */
  confidence: number;
  /** Triggering factors */
  triggers: string[];
  /** Suggested gentle actions (non-authoritative) */
  suggestions: string[];
}

/**
 * Result of early warning analysis.
 */
export interface EarlyWarningResult {
  /** Active warnings (only those with confidence >= 0.7) */
  warnings: EarlyWarning[];
  /** Warnings that were considered but not surfaced (confidence < 0.7) */
  suppressed: number;
  /** Overall risk assessment */
  overallRisk: "none" | "low" | "moderate" | "elevated";
  /** Explanation of the assessment */
  explanation: string;
}

// =============================================================================
// WEEKLY SUMMARY TYPES
// =============================================================================

/**
 * Weekly behavioral summary.
 */
export interface WeeklySummary {
  /** Dominant emotional patterns observed */
  dominantPatterns: string[];
  /** Notable triggers or circumstances */
  notableTriggers: string[];
  /** Time windows with elevated risk */
  riskWindows: string[];
  /** Gentle, non-authoritative recommendations */
  recommendations: string[];
  /** Confidence in the summary */
  confidence: number;
  /** Week range (start - end dates) */
  weekRange: {
    start: Date;
    end: Date;
  };
  /** Statistics */
  stats: {
    totalEvents: number;
    avgEventsPerDay: number;
    mostActiveDay: string;
    mostActivePeriod: string;
  };
}

// =============================================================================
// SHARED CONSTANTS
// =============================================================================

/**
 * Minimum confidence threshold to include an event in analysis.
 */
export const MIN_EVENT_CONFIDENCE = 0.6;

/**
 * Minimum confidence to surface a warning.
 */
export const MIN_WARNING_CONFIDENCE = 0.7;

/**
 * Minimum events required for reliable analysis.
 */
export const MIN_EVENTS_FOR_ANALYSIS = 5;

/**
 * Minimum events for high-confidence analysis.
 */
export const MIN_EVENTS_HIGH_CONFIDENCE = 20;

/**
 * Time period boundaries (hours).
 */
export const TIME_PERIODS = {
  morning: { start: 6, end: 12 },
  afternoon: { start: 12, end: 17 },
  evening: { start: 17, end: 21 },
  "late-night": { start: 21, end: 6 },
} as const;

/**
 * Day names for display.
 */
export const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;
