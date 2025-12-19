/**
 * Early Warning System for NeuroArc
 *
 * PURPOSE:
 * Detects approaching risk states based on behavioral patterns.
 * Generates probability-aware warnings, NOT certainties.
 *
 * WARNING TYPES:
 * - Impulse risk: stress + impulse emotions in short window
 * - Burnout risk: sustained fatigue + high cognitive load
 * - Discipline decay: avoidance following motivation decline
 *
 * DATA REQUIREMENTS:
 * - Pattern consistency (not single events)
 * - Minimum confidence threshold (0.7) to surface warnings
 * - Recent events with temporal clustering
 *
 * LIMITATIONS:
 * - Cannot predict future behavior
 * - Cannot detect external factors
 * - Conservative by design - prefers silence over false alarms
 * - No personalized thresholds yet
 *
 * SAFETY RULE:
 * If confidence < 0.7, the warning is NOT surfaced.
 * Silence is better than false insight.
 *
 * TODO: Personalized risk thresholds (future prompt)
 * TODO: Historical accuracy tracking (future prompt)
 * TODO: Optional AI-enhanced risk assessment (future prompt)
 */

import type { BehaviorEvent } from "../storage/eventStore";
import type { InterpretedEmotion, InterpretationResult } from "../intelligence/types";
import type { CognitiveLoadResult } from "./types";
import type {
  EarlyWarning,
  EarlyWarningResult,
  WarningSeverity,
} from "./types";
import { MIN_EVENT_CONFIDENCE, MIN_WARNING_CONFIDENCE } from "./types";

// =============================================================================
// CONSTANTS
// =============================================================================

/** Window for pattern detection (hours) */
const DETECTION_WINDOW_HOURS = 48;

/** Minimum events in window to detect pattern */
const MIN_PATTERN_EVENTS = 3;

/** Emotion groups for pattern detection */
const EMOTION_GROUPS = {
  stressors: ["stress", "anxiety"] as InterpretedEmotion[],
  impulsive: ["impulse"] as InterpretedEmotion[],
  fatiguing: ["fatigue", "stress"] as InterpretedEmotion[],
  avoiding: ["avoidance"] as InterpretedEmotion[],
  positive: ["motivation", "content"] as InterpretedEmotion[],
};

// =============================================================================
// PATTERN DETECTION HELPERS
// =============================================================================

/**
 * Get recent events within window.
 */
function getRecentEvents(
  events: BehaviorEvent[],
  interpretations: InterpretationResult[],
  windowHours: number
): Array<{ event: BehaviorEvent; interpretation: InterpretationResult }> {
  const now = Date.now();
  const windowStart = now - windowHours * 60 * 60 * 1000;

  const recent: Array<{ event: BehaviorEvent; interpretation: InterpretationResult }> = [];

  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    const interpretation = interpretations[i];

    if (
      event.createdAt >= windowStart &&
      interpretation.confidence >= MIN_EVENT_CONFIDENCE
    ) {
      recent.push({ event, interpretation });
    }
  }

  return recent;
}

/**
 * Count emotions in a group within recent events.
 */
function countEmotionGroup(
  recentEvents: Array<{ event: BehaviorEvent; interpretation: InterpretationResult }>,
  group: InterpretedEmotion[]
): { count: number; avgConfidence: number } {
  let count = 0;
  let confidenceSum = 0;

  for (const { interpretation } of recentEvents) {
    if (group.includes(interpretation.primaryEmotion)) {
      count++;
      confidenceSum += interpretation.confidence;
    }
  }

  return {
    count,
    avgConfidence: count > 0 ? confidenceSum / count : 0,
  };
}

/**
 * Check if emotions co-occur within a short time window.
 */
function checkCoOccurrence(
  recentEvents: Array<{ event: BehaviorEvent; interpretation: InterpretationResult }>,
  emotionsA: InterpretedEmotion[],
  emotionsB: InterpretedEmotion[],
  maxGapHours: number
): boolean {
  // Sort by time
  const sorted = [...recentEvents].sort((a, b) => a.event.createdAt - b.event.createdAt);

  for (let i = 0; i < sorted.length - 1; i++) {
    const current = sorted[i];
    const next = sorted[i + 1];

    const gapHours = (next.event.createdAt - current.event.createdAt) / (1000 * 60 * 60);

    if (gapHours <= maxGapHours) {
      const currentInA = emotionsA.includes(current.interpretation.primaryEmotion);
      const nextInB = emotionsB.includes(next.interpretation.primaryEmotion);
      const currentInB = emotionsB.includes(current.interpretation.primaryEmotion);
      const nextInA = emotionsA.includes(next.interpretation.primaryEmotion);

      if ((currentInA && nextInB) || (currentInB && nextInA)) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Check for declining pattern (emotion A decreasing, emotion B increasing).
 */
function checkDeclinePattern(
  recentEvents: Array<{ event: BehaviorEvent; interpretation: InterpretationResult }>,
  declining: InterpretedEmotion[],
  rising: InterpretedEmotion[]
): boolean {
  if (recentEvents.length < 4) return false;

  // Split into halves
  const sorted = [...recentEvents].sort((a, b) => a.event.createdAt - b.event.createdAt);
  const mid = Math.floor(sorted.length / 2);
  const older = sorted.slice(0, mid);
  const newer = sorted.slice(mid);

  // Count declining emotions in each half
  const olderDeclining = older.filter((e) =>
    declining.includes(e.interpretation.primaryEmotion)
  ).length;
  const newerDeclining = newer.filter((e) =>
    declining.includes(e.interpretation.primaryEmotion)
  ).length;

  // Count rising emotions in each half
  const olderRising = older.filter((e) =>
    rising.includes(e.interpretation.primaryEmotion)
  ).length;
  const newerRising = newer.filter((e) =>
    rising.includes(e.interpretation.primaryEmotion)
  ).length;

  // Check for decline + rise pattern
  return newerDeclining < olderDeclining && newerRising > olderRising;
}

// =============================================================================
// WARNING DETECTION FUNCTIONS
// =============================================================================

/**
 * Detect impulse risk warning.
 * Trigger: stress + impulse emotions within short window.
 */
function detectImpulseRisk(
  recentEvents: Array<{ event: BehaviorEvent; interpretation: InterpretationResult }>
): EarlyWarning | null {
  const stressors = countEmotionGroup(recentEvents, EMOTION_GROUPS.stressors);
  const impulsive = countEmotionGroup(recentEvents, EMOTION_GROUPS.impulsive);

  // Need both stress and impulse signals
  if (stressors.count < 2 || impulsive.count < 1) {
    return null;
  }

  // Check for co-occurrence
  const coOccurs = checkCoOccurrence(
    recentEvents,
    EMOTION_GROUPS.stressors,
    EMOTION_GROUPS.impulsive,
    12 // 12 hour window
  );

  if (!coOccurs && impulsive.count < 2) {
    return null;
  }

  // Calculate confidence
  const patternStrength = Math.min(1, (stressors.count + impulsive.count) / 6);
  const avgConfidence = (stressors.avgConfidence + impulsive.avgConfidence) / 2;
  const confidence = patternStrength * avgConfidence;

  if (confidence < MIN_WARNING_CONFIDENCE) {
    return null;
  }

  // Determine severity
  let severity: WarningSeverity = "low";
  if (impulsive.count >= 3 && stressors.count >= 3) {
    severity = "high";
  } else if (impulsive.count >= 2 || coOccurs) {
    severity = "medium";
  }

  return {
    type: "impulse",
    severity,
    explanation:
      "Recent stress combined with impulsive feelings may increase vulnerability to reactive decisions.",
    confidence,
    triggers: [
      `${stressors.count} stress/anxiety events recently`,
      `${impulsive.count} impulse-related events recently`,
      coOccurs ? "Stress and impulse occurring close together" : "",
    ].filter(Boolean),
    suggestions: [
      "Consider pausing before major decisions",
      "A brief walk or break might help reset",
      "Notice if you're reaching for quick relief",
    ],
  };
}

/**
 * Detect burnout risk warning.
 * Trigger: sustained fatigue + high cognitive load.
 */
function detectBurnoutRisk(
  recentEvents: Array<{ event: BehaviorEvent; interpretation: InterpretationResult }>,
  cognitiveLoad: CognitiveLoadResult | null
): EarlyWarning | null {
  const fatiguing = countEmotionGroup(recentEvents, EMOTION_GROUPS.fatiguing);

  // Need sustained fatigue signals
  if (fatiguing.count < MIN_PATTERN_EVENTS) {
    return null;
  }

  // Fatigue should be consistent (more than 40% of events)
  const fatigueRatio = fatiguing.count / recentEvents.length;
  if (fatigueRatio < 0.4) {
    return null;
  }

  // Cognitive load amplifies concern
  const loadFactor = cognitiveLoad
    ? cognitiveLoad.level === "high"
      ? 1.2
      : cognitiveLoad.level === "moderate"
      ? 1.0
      : 0.8
    : 1.0;

  // Calculate confidence
  const patternStrength = Math.min(1, fatigueRatio * loadFactor);
  const confidence = patternStrength * fatiguing.avgConfidence;

  if (confidence < MIN_WARNING_CONFIDENCE) {
    return null;
  }

  // Determine severity
  let severity: WarningSeverity = "low";
  if (fatigueRatio > 0.6 && cognitiveLoad?.level === "high") {
    severity = "high";
  } else if (fatigueRatio > 0.5 || cognitiveLoad?.level === "high") {
    severity = "medium";
  }

  return {
    type: "burnout",
    severity,
    explanation:
      "Sustained fatigue and stress patterns suggest you may be approaching a low-energy state.",
    confidence,
    triggers: [
      `${fatiguing.count} fatigue/stress events in recent days`,
      `Fatigue appears in ${Math.round(fatigueRatio * 100)}% of recent logs`,
      cognitiveLoad?.level === "high" ? "Elevated cognitive load" : "",
    ].filter(Boolean),
    suggestions: [
      "Rest might be more valuable than pushing through",
      "Consider what you can delegate or postpone",
      "Small recovery breaks can prevent bigger crashes",
    ],
  };
}

/**
 * Detect discipline decay warning.
 * Trigger: avoidance following motivation decline.
 */
function detectDisciplineDecay(
  recentEvents: Array<{ event: BehaviorEvent; interpretation: InterpretationResult }>
): EarlyWarning | null {
  const avoiding = countEmotionGroup(recentEvents, EMOTION_GROUPS.avoiding);
  const positive = countEmotionGroup(recentEvents, EMOTION_GROUPS.positive);

  // Need avoidance signals
  if (avoiding.count < 2) {
    return null;
  }

  // Check for decline pattern (motivation down, avoidance up)
  const hasDeclinePattern = checkDeclinePattern(
    recentEvents,
    EMOTION_GROUPS.positive,
    EMOTION_GROUPS.avoiding
  );

  if (!hasDeclinePattern && avoiding.count < 3) {
    return null;
  }

  // Calculate confidence
  const avoidanceRatio = avoiding.count / recentEvents.length;
  const patternStrength = hasDeclinePattern ? 0.9 : avoidanceRatio;
  const confidence = patternStrength * avoiding.avgConfidence;

  if (confidence < MIN_WARNING_CONFIDENCE) {
    return null;
  }

  // Determine severity
  let severity: WarningSeverity = "low";
  if (hasDeclinePattern && avoiding.count >= 3) {
    severity = "high";
  } else if (hasDeclinePattern || avoiding.count >= 3) {
    severity = "medium";
  }

  return {
    type: "discipline-drop",
    severity,
    explanation:
      "A pattern of avoidance following reduced motivation may signal a discipline dip.",
    confidence,
    triggers: [
      `${avoiding.count} avoidance events recently`,
      hasDeclinePattern ? "Motivation appears to be declining" : "",
      positive.count < 2 ? "Few positive/motivated moments logged" : "",
    ].filter(Boolean),
    suggestions: [
      "Start with the smallest possible step",
      "Reconnect with why this matters to you",
      "Gentle accountability might help more than pressure",
    ],
  };
}

// =============================================================================
// MAIN WARNING FUNCTION
// =============================================================================

/**
 * Analyze events for early warning signals.
 *
 * @param events - Raw events from storage
 * @param interpretations - Interpretation results (must match events by index)
 * @param cognitiveLoad - Optional cognitive load result for enhanced detection
 * @returns Early warning result with any active warnings
 */
export function analyzeEarlyWarnings(
  events: BehaviorEvent[],
  interpretations: InterpretationResult[],
  cognitiveLoad: CognitiveLoadResult | null = null
): EarlyWarningResult {
  const recentEvents = getRecentEvents(events, interpretations, DETECTION_WINDOW_HOURS);

  // Handle insufficient data
  if (recentEvents.length < MIN_PATTERN_EVENTS) {
    return {
      warnings: [],
      suppressed: 0,
      overallRisk: "none",
      explanation: "Not enough recent data to assess risk patterns.",
    };
  }

  // Detect all potential warnings
  const potentialWarnings: Array<EarlyWarning | null> = [
    detectImpulseRisk(recentEvents),
    detectBurnoutRisk(recentEvents, cognitiveLoad),
    detectDisciplineDecay(recentEvents),
  ];

  // Filter to only high-confidence warnings
  const activeWarnings: EarlyWarning[] = [];
  let suppressed = 0;

  for (const warning of potentialWarnings) {
    if (warning) {
      if (warning.confidence >= MIN_WARNING_CONFIDENCE) {
        activeWarnings.push(warning);
      } else {
        suppressed++;
      }
    }
  }

  // Determine overall risk
  let overallRisk: EarlyWarningResult["overallRisk"] = "none";
  if (activeWarnings.some((w) => w.severity === "high")) {
    overallRisk = "elevated";
  } else if (activeWarnings.some((w) => w.severity === "medium")) {
    overallRisk = "moderate";
  } else if (activeWarnings.length > 0) {
    overallRisk = "low";
  }

  // Generate explanation
  let explanation: string;
  if (activeWarnings.length === 0) {
    if (suppressed > 0) {
      explanation = "Some patterns were noticed but confidence is too low to report. Keep logging for better insights.";
    } else {
      explanation = "No significant risk patterns detected in recent data.";
    }
  } else {
    const types = activeWarnings.map((w) => w.type).join(", ");
    explanation = `${activeWarnings.length} pattern(s) suggest potential ${types} concerns.`;
  }

  return {
    warnings: activeWarnings,
    suppressed,
    overallRisk,
    explanation,
  };
}

/**
 * Get the highest severity warning, if any.
 */
export function getTopWarning(result: EarlyWarningResult): EarlyWarning | null {
  if (result.warnings.length === 0) return null;

  const severityOrder: WarningSeverity[] = ["high", "medium", "low"];

  for (const severity of severityOrder) {
    const warning = result.warnings.find((w) => w.severity === severity);
    if (warning) return warning;
  }

  return result.warnings[0];
}

/**
 * Check if any warnings warrant immediate attention.
 */
export function hasUrgentWarning(result: EarlyWarningResult): boolean {
  return result.warnings.some(
    (w) => w.severity === "high" && w.confidence >= 0.8
  );
}
