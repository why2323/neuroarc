/**
 * Patterns Module - NeuroArc Behavioral Pattern Engine
 *
 * This module provides temporal pattern aggregation, cognitive load calculation,
 * early warning detection, and weekly behavioral summaries.
 *
 * Import from this file for all pattern-related functionality.
 *
 * Usage:
 *   import { aggregatePatterns, calculateCognitiveLoad } from '@/lib/patterns';
 *
 * DESIGN PRINCIPLES:
 * - Confidence-aware outputs
 * - Conservative (silence > false insight)
 * - Explainable (no black boxes)
 * - No external AI or ML
 */

// Core types
export type {
  AggregatedSignal,
  AggregationResult,
  TimeCluster,
  DayPattern,
  CognitiveLoadResult,
  LoadContributor,
  EarlyWarning,
  EarlyWarningResult,
  WarningType,
  WarningSeverity,
  WeeklySummary,
} from "./types";

// Constants
export {
  MIN_EVENT_CONFIDENCE,
  MIN_WARNING_CONFIDENCE,
  MIN_EVENTS_FOR_ANALYSIS,
  MIN_EVENTS_HIGH_CONFIDENCE,
  TIME_PERIODS,
  DAY_NAMES,
} from "./types";

// Aggregation
export {
  aggregatePatterns,
  getEmotionDensity,
  isEmotionTrending,
} from "./aggregation";

// Cognitive Load
export {
  calculateCognitiveLoad,
  getLoadIndicator,
  isLoadElevated,
} from "./cognitiveLoad";

// Early Warnings
export {
  analyzeEarlyWarnings,
  getTopWarning,
  hasUrgentWarning,
} from "./earlyWarnings";

// Weekly Report
export {
  generateWeeklySummary,
  formatWeeklySummaryText,
  hasEnoughDataForReport,
} from "./weeklyReport";
