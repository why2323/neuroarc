/**
 * Cognitive Load Engine for NeuroArc
 *
 * PURPOSE:
 * Computes a Cognitive Load Index based on behavioral event patterns.
 * This represents the cumulative mental strain from recent behavioral events.
 *
 * DATA REQUIREMENTS:
 * - Interpreted events with confidence, valence, and timestamps
 * - Event metadata including intervals between events
 * - At least 5 events for basic calculation
 * - 20+ events for high-confidence results
 *
 * LIMITATIONS:
 * - Does not measure actual cognitive capacity
 * - Cannot detect external stressors not logged
 * - Conservative estimates when data is sparse
 * - No personalized baselines yet
 *
 * CONTRIBUTORS TO LOAD:
 * 1. Event density (more events → higher load)
 * 2. Negative valence ratio
 * 3. Fatigue + stress frequency
 * 4. Short intervals between events
 * 5. Contradiction/masking flags
 *
 * TODO: Personalized baseline thresholds (future prompt)
 * TODO: Longitudinal trend analysis (future prompt)
 * TODO: Optional AI-enhanced interpretation (future prompt)
 */

import type { BehaviorEvent } from "../storage/eventStore";
import type { InterpretationResult } from "../intelligence/types";
import type { CognitiveLoadResult, LoadContributor } from "./types";
import { MIN_EVENT_CONFIDENCE, MIN_EVENTS_FOR_ANALYSIS, MIN_EVENTS_HIGH_CONFIDENCE } from "./types";

// =============================================================================
// CONSTANTS
// =============================================================================

/** Weights for each contributor (must sum to 1.0) */
const CONTRIBUTOR_WEIGHTS = {
  eventDensity: 0.20,
  negativeValence: 0.25,
  fatigueStress: 0.25,
  shortIntervals: 0.15,
  contradictionMasking: 0.15,
} as const;

/** Thresholds for density calculation */
const DENSITY_THRESHOLDS = {
  low: 1,    // < 1 event/day = low density
  medium: 3, // 1-3 events/day = medium
  high: 5,   // > 5 events/day = high
} as const;

/** Short interval threshold (minutes) */
const SHORT_INTERVAL_THRESHOLD = 60;

/** Analysis window in hours */
const ANALYSIS_WINDOW_HOURS = 72;

// =============================================================================
// CONTRIBUTOR CALCULATIONS
// =============================================================================

/**
 * Calculate event density contributor.
 * Higher density = higher load.
 */
function calculateDensityContributor(
  events: BehaviorEvent[],
  windowHours: number
): LoadContributor {
  const days = windowHours / 24;
  const eventsPerDay = events.length / days;

  // Normalize to 0-1 scale
  let rawValue: number;
  if (eventsPerDay <= DENSITY_THRESHOLDS.low) {
    rawValue = 0.2;
  } else if (eventsPerDay <= DENSITY_THRESHOLDS.medium) {
    rawValue = 0.3 + ((eventsPerDay - DENSITY_THRESHOLDS.low) / (DENSITY_THRESHOLDS.medium - DENSITY_THRESHOLDS.low)) * 0.3;
  } else if (eventsPerDay <= DENSITY_THRESHOLDS.high) {
    rawValue = 0.6 + ((eventsPerDay - DENSITY_THRESHOLDS.medium) / (DENSITY_THRESHOLDS.high - DENSITY_THRESHOLDS.medium)) * 0.3;
  } else {
    rawValue = 0.9 + Math.min(0.1, (eventsPerDay - DENSITY_THRESHOLDS.high) * 0.02);
  }

  rawValue = Math.min(1, rawValue);

  return {
    factor: "Event density",
    weight: CONTRIBUTOR_WEIGHTS.eventDensity,
    rawValue,
    contribution: rawValue * CONTRIBUTOR_WEIGHTS.eventDensity * 100,
  };
}

/**
 * Calculate negative valence ratio contributor.
 * More negative events = higher load.
 */
function calculateNegativeValenceContributor(
  events: BehaviorEvent[]
): LoadContributor {
  let negativeCount = 0;

  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    if (event.valence === "negative") {
      negativeCount++;
    }
  }

  const rawValue = events.length > 0 ? negativeCount / events.length : 0;

  return {
    factor: "Negative experiences",
    weight: CONTRIBUTOR_WEIGHTS.negativeValence,
    rawValue,
    contribution: rawValue * CONTRIBUTOR_WEIGHTS.negativeValence * 100,
  };
}

/**
 * Calculate fatigue + stress frequency contributor.
 * These emotions specifically increase cognitive load.
 */
function calculateFatigueStressContributor(
  interpretations: InterpretationResult[]
): LoadContributor {
  const loadingEmotions = ["fatigue", "stress", "anxiety"];
  let count = 0;

  for (const interp of interpretations) {
    if (loadingEmotions.includes(interp.primaryEmotion)) {
      count++;
    }
    // Also count modifiers
    for (const mod of interp.modifiers) {
      if (loadingEmotions.includes(mod)) {
        count += 0.5;
      }
    }
  }

  // Normalize: expect roughly 30% as baseline
  const ratio = interpretations.length > 0 ? count / interpretations.length : 0;
  const rawValue = Math.min(1, ratio / 0.5); // 50% fatigue/stress = max load

  return {
    factor: "Fatigue and stress signals",
    weight: CONTRIBUTOR_WEIGHTS.fatigueStress,
    rawValue,
    contribution: rawValue * CONTRIBUTOR_WEIGHTS.fatigueStress * 100,
  };
}

/**
 * Calculate short intervals contributor.
 * Rapid logging suggests heightened state.
 */
function calculateShortIntervalsContributor(
  events: BehaviorEvent[]
): LoadContributor {
  let shortIntervalCount = 0;
  let totalIntervals = 0;

  for (const event of events) {
    if (event.metadata.minutesSinceLast !== undefined) {
      totalIntervals++;
      if (event.metadata.minutesSinceLast < SHORT_INTERVAL_THRESHOLD) {
        shortIntervalCount++;
      }
    }
  }

  const rawValue = totalIntervals > 0 ? shortIntervalCount / totalIntervals : 0;

  return {
    factor: "Rapid event logging",
    weight: CONTRIBUTOR_WEIGHTS.shortIntervals,
    rawValue,
    contribution: rawValue * CONTRIBUTOR_WEIGHTS.shortIntervals * 100,
  };
}

/**
 * Calculate contradiction/masking contributor.
 * These flags suggest suppressed cognitive load.
 */
function calculateContradictionMaskingContributor(
  interpretations: InterpretationResult[]
): LoadContributor {
  let flagCount = 0;

  for (const interp of interpretations) {
    if (interp.contradictionDetected) flagCount++;
    if (interp.maskingDetected) flagCount++;
  }

  // Each flag adds to potential hidden load
  const maxFlags = interpretations.length * 2;
  const rawValue = maxFlags > 0 ? flagCount / maxFlags : 0;

  // Amplify because these are strong signals
  const amplified = Math.min(1, rawValue * 2);

  return {
    factor: "Emotional masking signals",
    weight: CONTRIBUTOR_WEIGHTS.contradictionMasking,
    rawValue: amplified,
    contribution: amplified * CONTRIBUTOR_WEIGHTS.contradictionMasking * 100,
  };
}

// =============================================================================
// LEVEL DETERMINATION
// =============================================================================

/**
 * Determine load level from score.
 */
function getLoadLevel(score: number): "low" | "moderate" | "high" {
  if (score < 35) return "low";
  if (score < 65) return "moderate";
  return "high";
}

// =============================================================================
// EXPLANATION GENERATION
// =============================================================================

/**
 * Generate human-readable explanation.
 */
function generateExplanation(
  score: number,
  level: "low" | "moderate" | "high",
  contributors: LoadContributor[],
  eventCount: number
): string {
  const parts: string[] = [];

  // Opening based on level
  if (level === "low") {
    parts.push("Your recent patterns suggest a manageable cognitive load.");
  } else if (level === "moderate") {
    parts.push("Your recent patterns suggest moderate cognitive demand.");
  } else {
    parts.push("Your recent patterns suggest elevated cognitive load.");
  }

  // Top contributors
  const sortedContributors = [...contributors].sort(
    (a, b) => b.contribution - a.contribution
  );

  const topContributors = sortedContributors
    .filter((c) => c.contribution > 5)
    .slice(0, 2);

  if (topContributors.length > 0) {
    const factors = topContributors.map((c) => c.factor.toLowerCase()).join(" and ");
    parts.push(`Main factors: ${factors}.`);
  }

  // Data sufficiency warning
  if (eventCount < MIN_EVENTS_HIGH_CONFIDENCE) {
    parts.push("More data would improve accuracy.");
  }

  return parts.join(" ");
}

/**
 * Generate contributor descriptions for UI.
 */
function generateContributorDescriptions(contributors: LoadContributor[]): string[] {
  const descriptions: string[] = [];
  const sorted = [...contributors].sort((a, b) => b.contribution - a.contribution);

  for (const c of sorted) {
    if (c.contribution > 3) {
      const intensity = c.rawValue > 0.6 ? "significant" : c.rawValue > 0.3 ? "moderate" : "mild";
      descriptions.push(`${c.factor}: ${intensity} impact`);
    }
  }

  return descriptions;
}

// =============================================================================
// MAIN CALCULATION FUNCTION
// =============================================================================

/**
 * Calculate Cognitive Load Index from events and interpretations.
 *
 * @param events - Raw events from storage
 * @param interpretations - Interpretation results (must match events by index)
 * @param windowHours - Analysis window in hours (default: 72)
 * @returns Cognitive load result with score, level, and explanation
 */
export function calculateCognitiveLoad(
  events: BehaviorEvent[],
  interpretations: InterpretationResult[],
  windowHours = ANALYSIS_WINDOW_HOURS
): CognitiveLoadResult {
  const now = Date.now();
  const windowStart = now - windowHours * 60 * 60 * 1000;

  // Filter to window and confidence threshold
  const filteredEvents: BehaviorEvent[] = [];
  const filteredInterpretations: InterpretationResult[] = [];

  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    const interpretation = interpretations[i];

    if (
      event.createdAt >= windowStart &&
      interpretation.confidence >= MIN_EVENT_CONFIDENCE
    ) {
      filteredEvents.push(event);
      filteredInterpretations.push(interpretation);
    }
  }

  // Handle insufficient data
  if (filteredEvents.length < MIN_EVENTS_FOR_ANALYSIS) {
    return {
      score: 0,
      level: "low",
      contributors: [],
      confidence: 0,
      explanation: "Not enough recent data to calculate cognitive load. Keep logging to see your patterns.",
    };
  }

  // Calculate all contributors
  const contributors: LoadContributor[] = [
    calculateDensityContributor(filteredEvents, windowHours),
    calculateNegativeValenceContributor(filteredEvents),
    calculateFatigueStressContributor(filteredInterpretations),
    calculateShortIntervalsContributor(filteredEvents),
    calculateContradictionMaskingContributor(filteredInterpretations),
  ];

  // Sum contributions for final score
  const rawScore = contributors.reduce((sum, c) => sum + c.contribution, 0);

  // Clamp score to 0-100
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  // Determine level
  const level = getLoadLevel(score);

  // Calculate confidence based on data sufficiency
  const dataSufficiency = Math.min(1, filteredEvents.length / MIN_EVENTS_HIGH_CONFIDENCE);
  const avgEventConfidence =
    filteredInterpretations.reduce((sum, i) => sum + i.confidence, 0) /
    filteredInterpretations.length;

  const confidence = dataSufficiency * avgEventConfidence;

  // Generate outputs
  const explanation = generateExplanation(score, level, contributors, filteredEvents.length);
  const contributorDescriptions = generateContributorDescriptions(contributors);

  return {
    score,
    level,
    contributors: contributorDescriptions,
    confidence,
    explanation,
  };
}

/**
 * Get a simplified load indicator for quick UI display.
 */
export function getLoadIndicator(result: CognitiveLoadResult): {
  emoji: string;
  label: string;
  color: string;
} {
  switch (result.level) {
    case "low":
      return { emoji: "🟢", label: "Low Load", color: "green" };
    case "moderate":
      return { emoji: "🟡", label: "Moderate Load", color: "yellow" };
    case "high":
      return { emoji: "🔴", label: "High Load", color: "red" };
  }
}

/**
 * Check if load warrants attention.
 */
export function isLoadElevated(result: CognitiveLoadResult): boolean {
  return result.level === "high" && result.confidence >= 0.6;
}
