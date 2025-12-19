/**
 * Weekly Report Generator for NeuroArc
 *
 * PURPOSE:
 * Generates non-authoritative weekly behavioral summaries.
 * Uses probabilistic phrasing and gentle recommendations.
 *
 * OUTPUT INCLUDES:
 * - Dominant emotional patterns
 * - Notable triggers
 * - Risk windows (time periods)
 * - Gentle recommendations
 *
 * DATA REQUIREMENTS:
 * - At least 5 events in the week
 * - Events with confidence >= 0.6
 * - Interpretation results for pattern analysis
 *
 * LIMITATIONS:
 * - Cannot capture unlogged experiences
 * - No causal inference
 * - Conservative with low data
 * - No personalized benchmarks yet
 *
 * TONE GUIDELINES:
 * - Avoid commanding language
 * - Use "may", "might", "appears to"
 * - Reflect observations, not judgments
 * - Confidence reflects data sufficiency
 *
 * TODO: Longitudinal trend comparison (future prompt)
 * TODO: Personalized baseline comparison (future prompt)
 * TODO: Goal tracking integration (future prompt)
 */

import type { BehaviorEvent } from "../storage/eventStore";
import type { InterpretedEmotion, InterpretationResult } from "../intelligence/types";
import type { WeeklySummary } from "./types";
import { aggregatePatterns } from "./aggregation";
import { calculateCognitiveLoad } from "./cognitiveLoad";
import { analyzeEarlyWarnings } from "./earlyWarnings";
import { MIN_EVENTS_HIGH_CONFIDENCE } from "./types";

// =============================================================================
// CONSTANTS
// =============================================================================

/** One week in hours */
const WEEK_HOURS = 168;

/** Minimum events for a meaningful weekly report */
const MIN_EVENTS_FOR_REPORT = 5;

// =============================================================================
// PATTERN ANALYSIS
// =============================================================================

/**
 * Identify dominant emotional patterns from aggregation.
 */
function identifyDominantPatterns(
  events: BehaviorEvent[],
  interpretations: InterpretationResult[]
): string[] {
  const aggregation = aggregatePatterns(events, interpretations, WEEK_HOURS);
  const patterns: string[] = [];

  // Add pattern descriptions from aggregation
  for (const desc of aggregation.descriptions.slice(0, 3)) {
    patterns.push(desc);
  }

  // Add emotion frequency insights
  if (aggregation.signals.length > 0) {
    const top = aggregation.signals[0];
    if (top.frequency >= 3 && !patterns.some((p) => p.includes(top.emotion))) {
      patterns.push(
        `${capitalize(top.emotion)} was logged ${top.frequency} times this week.`
      );
    }

    // Check for second significant emotion
    if (aggregation.signals.length > 1) {
      const second = aggregation.signals[1];
      if (second.frequency >= 2 && second.emotion !== top.emotion) {
        patterns.push(
          `${capitalize(second.emotion)} also appeared frequently (${second.frequency} times).`
        );
      }
    }
  }

  return patterns.slice(0, 4); // Max 4 patterns
}

/**
 * Identify notable triggers or circumstances.
 */
function identifyTriggers(
  events: BehaviorEvent[],
  interpretations: InterpretationResult[]
): string[] {
  const triggers: string[] = [];
  const aggregation = aggregatePatterns(events, interpretations, WEEK_HOURS);

  // Time-based triggers
  const timeClusters = aggregation.timeClusters.filter((c) => c.eventCount >= 2);

  for (const cluster of timeClusters.slice(0, 2)) {
    if (cluster.dominantEmotions.length > 0) {
      const negative = ["stress", "anxiety", "fatigue", "impulse", "avoidance"];
      if (negative.includes(cluster.dominantEmotions[0])) {
        triggers.push(
          `${capitalize(cluster.dominantEmotions[0])} tends to appear during ${cluster.period} hours.`
        );
      }
    }
  }

  // Day-based triggers
  const activeDays = aggregation.dayPatterns.filter(
    (d) => d.eventCount >= 2 && d.dominantEmotion
  );

  const negativeEmotions: InterpretedEmotion[] = ["stress", "anxiety", "fatigue"];

  for (const day of activeDays) {
    if (day.dominantEmotion && negativeEmotions.includes(day.dominantEmotion)) {
      triggers.push(
        `${day.dayName}s showed more ${day.dominantEmotion} than other days.`
      );
      break; // Only one day trigger
    }
  }

  // Short interval patterns
  let shortIntervalCount = 0;
  for (const event of events) {
    if (
      event.metadata.minutesSinceLast !== undefined &&
      event.metadata.minutesSinceLast < 60
    ) {
      shortIntervalCount++;
    }
  }

  if (shortIntervalCount >= 3) {
    triggers.push(
      "Multiple events logged in quick succession may indicate heightened states."
    );
  }

  return triggers.slice(0, 3); // Max 3 triggers
}

/**
 * Identify risk windows based on patterns.
 */
function identifyRiskWindows(
  events: BehaviorEvent[],
  interpretations: InterpretationResult[]
): string[] {
  const windows: string[] = [];
  const aggregation = aggregatePatterns(events, interpretations, WEEK_HOURS);
  const warnings = analyzeEarlyWarnings(events, interpretations);

  // Time-based risk windows
  const negativeEmotions: InterpretedEmotion[] = [
    "stress",
    "anxiety",
    "fatigue",
    "impulse",
  ];

  for (const cluster of aggregation.timeClusters) {
    if (cluster.eventCount >= 2) {
      const hasNegative = cluster.dominantEmotions.some((e) =>
        negativeEmotions.includes(e)
      );
      if (hasNegative) {
        windows.push(
          `${capitalize(cluster.period)} (${cluster.hourRange}) may be a vulnerable period.`
        );
      }
    }
  }

  // Warning-based windows
  if (warnings.warnings.length > 0) {
    for (const warning of warnings.warnings) {
      if (warning.type === "impulse") {
        windows.push("Impulse vulnerability may be elevated when stress is high.");
      } else if (warning.type === "burnout") {
        windows.push("Extended fatigue patterns suggest recovery time may help.");
      }
    }
  }

  return [...new Set(windows)].slice(0, 3); // Unique, max 3
}

/**
 * Generate gentle, non-authoritative recommendations.
 */
function generateRecommendations(
  events: BehaviorEvent[],
  interpretations: InterpretationResult[]
): string[] {
  const recommendations: string[] = [];
  const aggregation = aggregatePatterns(events, interpretations, WEEK_HOURS);
  const cognitiveLoad = calculateCognitiveLoad(events, interpretations);
  const warnings = analyzeEarlyWarnings(events, interpretations, cognitiveLoad);

  // Based on dominant emotion
  if (aggregation.signals.length > 0) {
    const top = aggregation.signals[0];

    switch (top.emotion) {
      case "stress":
        recommendations.push(
          "Brief breaks during high-stress periods might help maintain balance."
        );
        break;
      case "fatigue":
        recommendations.push(
          "Prioritizing rest when fatigue appears could prevent deeper depletion."
        );
        break;
      case "anxiety":
        recommendations.push(
          "Grounding techniques may help when anxious thoughts emerge."
        );
        break;
      case "impulse":
        recommendations.push(
          "A short pause before decisions might reveal clearer thinking."
        );
        break;
      case "avoidance":
        recommendations.push(
          "Starting with the smallest step can sometimes break avoidance cycles."
        );
        break;
      case "motivation":
        recommendations.push(
          "Riding this momentum with focused action could amplify progress."
        );
        break;
      case "content":
        recommendations.push(
          "Noting what contributes to contentment can help recreate it."
        );
        break;
    }
  }

  // Based on cognitive load
  if (cognitiveLoad.level === "high") {
    recommendations.push(
      "Reducing commitments temporarily might help with elevated cognitive load."
    );
  }

  // Based on warnings
  if (warnings.overallRisk === "elevated" || warnings.overallRisk === "moderate") {
    recommendations.push(
      "Extra self-compassion during challenging patterns can make a difference."
    );
  }

  // Time-based
  const lateNightCluster = aggregation.timeClusters.find(
    (c) => c.period === "late-night" && c.eventCount >= 2
  );

  if (lateNightCluster) {
    recommendations.push(
      "Late-night patterns may benefit from earlier wind-down routines."
    );
  }

  // General if few recommendations
  if (recommendations.length < 2) {
    recommendations.push(
      "Consistent logging helps reveal patterns that might otherwise go unnoticed."
    );
  }

  return recommendations.slice(0, 4); // Max 4 recommendations
}

// =============================================================================
// STATISTICS CALCULATION
// =============================================================================

/**
 * Calculate weekly statistics.
 */
function calculateStats(
  events: BehaviorEvent[],
  aggregation: ReturnType<typeof aggregatePatterns>
): WeeklySummary["stats"] {
  // Most active day
  const maxDay = aggregation.dayPatterns.reduce(
    (max, d) => (d.eventCount > max.eventCount ? d : max),
    aggregation.dayPatterns[0]
  );

  // Most active period
  const maxPeriod = aggregation.timeClusters.reduce(
    (max, c) => (c.eventCount > (max?.eventCount || 0) ? c : max),
    aggregation.timeClusters[0]
  );

  return {
    totalEvents: events.length,
    avgEventsPerDay: Math.round((events.length / 7) * 10) / 10,
    mostActiveDay: maxDay?.dayName || "Unknown",
    mostActivePeriod: maxPeriod?.period || "Unknown",
  };
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Capitalize first letter.
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Get week date range.
 */
function getWeekRange(now: number): { start: Date; end: Date } {
  const end = new Date(now);
  const start = new Date(now - WEEK_HOURS * 60 * 60 * 1000);
  return { start, end };
}

// =============================================================================
// MAIN REPORT FUNCTION
// =============================================================================

/**
 * Generate a weekly behavioral summary.
 *
 * @param events - Raw events from storage
 * @param interpretations - Interpretation results (must match events by index)
 * @returns Weekly summary with patterns, triggers, and recommendations
 */
export function generateWeeklySummary(
  events: BehaviorEvent[],
  interpretations: InterpretationResult[]
): WeeklySummary {
  const now = Date.now();
  const weekStart = now - WEEK_HOURS * 60 * 60 * 1000;

  // Filter to this week
  const weekEvents: BehaviorEvent[] = [];
  const weekInterpretations: InterpretationResult[] = [];

  for (let i = 0; i < events.length; i++) {
    if (events[i].createdAt >= weekStart) {
      weekEvents.push(events[i]);
      weekInterpretations.push(interpretations[i]);
    }
  }

  const weekRange = getWeekRange(now);

  // Handle insufficient data
  if (weekEvents.length < MIN_EVENTS_FOR_REPORT) {
    return {
      dominantPatterns: [
        "Not enough data this week to identify patterns.",
        "Keep logging to build your behavioral profile.",
      ],
      notableTriggers: [],
      riskWindows: [],
      recommendations: [
        "Try logging how you feel a few times each day.",
        "Even brief notes can reveal meaningful patterns over time.",
      ],
      confidence: 0,
      weekRange,
      stats: {
        totalEvents: weekEvents.length,
        avgEventsPerDay: Math.round((weekEvents.length / 7) * 10) / 10,
        mostActiveDay: "Unknown",
        mostActivePeriod: "Unknown",
      },
    };
  }

  // Generate report components
  const aggregation = aggregatePatterns(weekEvents, weekInterpretations, WEEK_HOURS);
  const dominantPatterns = identifyDominantPatterns(weekEvents, weekInterpretations);
  const notableTriggers = identifyTriggers(weekEvents, weekInterpretations);
  const riskWindows = identifyRiskWindows(weekEvents, weekInterpretations);
  const recommendations = generateRecommendations(weekEvents, weekInterpretations);
  const stats = calculateStats(weekEvents, aggregation);

  // Calculate confidence
  const dataSufficiency = Math.min(1, weekEvents.length / MIN_EVENTS_HIGH_CONFIDENCE);
  const avgConfidence =
    weekInterpretations.reduce((sum, i) => sum + i.confidence, 0) /
    weekInterpretations.length;

  const confidence = dataSufficiency * avgConfidence;

  return {
    dominantPatterns,
    notableTriggers,
    riskWindows,
    recommendations,
    confidence,
    weekRange,
    stats,
  };
}

/**
 * Format weekly summary as text (for display or export).
 */
export function formatWeeklySummaryText(summary: WeeklySummary): string {
  const lines: string[] = [];

  lines.push("═══ Weekly Behavioral Summary ═══");
  lines.push("");

  // Date range
  const startDate = summary.weekRange.start.toLocaleDateString();
  const endDate = summary.weekRange.end.toLocaleDateString();
  lines.push(`Period: ${startDate} - ${endDate}`);
  lines.push(`Events logged: ${summary.stats.totalEvents}`);
  lines.push("");

  // Patterns
  if (summary.dominantPatterns.length > 0) {
    lines.push("📊 Patterns Observed:");
    for (const pattern of summary.dominantPatterns) {
      lines.push(`  • ${pattern}`);
    }
    lines.push("");
  }

  // Triggers
  if (summary.notableTriggers.length > 0) {
    lines.push("🔍 Notable Observations:");
    for (const trigger of summary.notableTriggers) {
      lines.push(`  • ${trigger}`);
    }
    lines.push("");
  }

  // Risk windows
  if (summary.riskWindows.length > 0) {
    lines.push("⚠️ Potential Vulnerable Periods:");
    for (const window of summary.riskWindows) {
      lines.push(`  • ${window}`);
    }
    lines.push("");
  }

  // Recommendations
  if (summary.recommendations.length > 0) {
    lines.push("💡 Gentle Suggestions:");
    for (const rec of summary.recommendations) {
      lines.push(`  • ${rec}`);
    }
    lines.push("");
  }

  // Confidence note
  if (summary.confidence < 0.6) {
    lines.push("Note: More data would improve the accuracy of these insights.");
  }

  return lines.join("\n");
}

/**
 * Check if there's enough data for a meaningful report.
 */
export function hasEnoughDataForReport(
  events: BehaviorEvent[],
  windowHours = WEEK_HOURS
): boolean {
  const now = Date.now();
  const windowStart = now - windowHours * 60 * 60 * 1000;

  let count = 0;
  for (const event of events) {
    if (event.createdAt >= windowStart) count++;
  }

  return count >= MIN_EVENTS_FOR_REPORT;
}
