/**
 * Intelligence Types for NeuroArc
 *
 * PURPOSE:
 * Defines the core types for the behavioral interpretation engine.
 * These types support deterministic, rule-based emotion interpretation.
 *
 * WHY RULE-BASED:
 * - Fully explainable to users
 * - No black-box predictions
 * - Consistent, reproducible results
 * - No external dependencies or API calls
 *
 * FUTURE EXTENSIONS:
 * TODO: Cognitive Load calculation types (future prompt)
 * TODO: Pattern aggregation types (future prompt)
 * TODO: Early Warning threshold types (future prompt)
 */

/**
 * Canonical set of interpreted emotions.
 * These are the psychological signals we can derive from user input.
 */
export type InterpretedEmotion =
  | "stress"
  | "fatigue"
  | "anxiety"
  | "motivation"
  | "impulse"
  | "avoidance"
  | "content"
  | "neutral";

/**
 * Result of interpreting a behavioral event.
 * Contains the primary emotion, confidence metrics, and explanation.
 */
export interface InterpretationResult {
  /** The primary emotion derived from the event */
  primaryEmotion: InterpretedEmotion;
  /** Confidence score (0.5 - 0.98, never 1.0) */
  confidence: number;
  /** Breakdown of how confidence was derived */
  derivedFrom: {
    /** Weight from explicit user selections (~0.8) */
    selectionWeight: number;
    /** Weight from optional text analysis (~0.2) */
    textWeight: number;
  };
  /** Secondary emotions detected as modifiers */
  modifiers: InterpretedEmotion[];
  /** True if text emotion conflicts with selected emotion */
  contradictionDetected: boolean;
  /** True if masking phrases suggest hidden emotional state */
  maskingDetected: boolean;
  /** Human-readable explanation of interpretation */
  explanation: string;
}

/**
 * Result from analyzing optional text input.
 * Used internally by the interpreter.
 */
export interface TextAnalysisResult {
  /** Emotions detected in the text */
  detectedEmotions: InterpretedEmotion[];
  /** Modifier to apply to base confidence (-0.2 to +0.2) */
  confidenceModifier: number;
  /** Whether masking language was detected */
  maskingDetected: boolean;
  /** Intensity level detected (for explanation) */
  intensityLevel: "low" | "normal" | "high";
  /** Whether negation was detected */
  negationDetected: boolean;
}

/**
 * Keyword entry with optional weight for prioritization.
 */
export interface KeywordEntry {
  term: string;
  weight?: number; // Default 1.0
}

/**
 * Structure for emotion keyword groups.
 */
export interface EmotionKeywords {
  /** Standard, clinical terms */
  core: string[];
  /** Casual/slang expressions */
  slang: string[];
  /** Multi-word phrases */
  phrases: string[];
}

/**
 * Mapping of feeling chip labels to interpreted emotions.
 * This bridges the UI selections to our emotion system.
 */
export type FeelingToEmotionMap = Record<string, InterpretedEmotion>;
