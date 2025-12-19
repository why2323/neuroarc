/**
 * Intelligence Module - NeuroArc Behavioral Interpretation Engine
 *
 * This module provides deterministic, rule-based interpretation of behavioral events.
 * Import from this file for all intelligence-related functionality.
 *
 * Usage:
 *   import { interpretEvent, InterpretedEmotion } from '@/lib/intelligence';
 *
 * NO EXTERNAL AI OR ML:
 * All logic is rule-based, keyword-driven, and fully explainable.
 */

// Core types
export type {
  InterpretedEmotion,
  InterpretationResult,
  TextAnalysisResult,
  EmotionKeywords,
  FeelingToEmotionMap,
} from "./types";

// Main interpreter
export {
  interpretEvent,
  interpretEvents,
  getConfidenceLabel,
  flagsAttention,
} from "./eventInterpreter";

// Text analyzer (for advanced usage)
export {
  analyzeText,
  textContainsEmotion,
  getAnalysisSummary,
} from "./textAnalyzer";

// Keyword utilities (for extensions)
export {
  KEYWORD_MAP,
  FEELING_TO_EMOTION,
  INTENSITY_BOOSTERS,
  CONFIDENCE_DAMPENERS,
  MASKING_PHRASES,
  NEGATION_WORDS,
  getAllKeywordsForEmotion,
  getEmotionsForKeyword,
} from "./keywordMap";
