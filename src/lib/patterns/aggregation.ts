/**
 * Pattern Aggregation Engine for NeuroArc
 *
 * PURPOSE:
 * Aggregates interpreted behavioral events over time to surface patterns.
 * Groups events by emotion, time of day, and day of week.
 *
 * DATA REQUIREMENTS:
 * - Interpreted events with confidence scores
 * - Timestamps for temporal analysis
 * - Minimum 5 events for basic analysis
 * - 20+ events for high-confidence patterns
 *
 * LIMITATIONS:
 * - Cannot infer causation, only correlation
 * - Recent data weighted more heavily (recency bias by design)
 * - Events with confidence < 0.6 are excluded
 * - No personalization yet (uses fixed thresholds)
 *
 * TODO: Longitudinal learning to adjust weights over time (future prompt)
 * TODO: Personalization thresholds based on user history (future prompt)
 */

import type { BehaviorEvent } from "../storage/eventStore";
import type { InterpretedEmotion, InterpretationResult } from "../intelligence/types";
import type {
  AggregatedSignal,
  AggregationResult,
  TimeCluster,
  DayPattern,
} from "./types";
import {
  MIN_EVENT_CONFIDENCE,
  MIN_EVENTS_FOR_ANALYSIS,
  MIN_EVENTS_HIGH_CONFIDENCE,
  TIME_PERIODS,
  DAY_NAMES,
} from "./types";

// =============================================================================
// TYPES FOR INTERNAL USE
// =============================================================================

interface InterpretedEvent {
  event: BehaviorEvent;
  interpretation: InterpretationResult;
}

// =============================================================================
// TIME PERIOD HELPERS
// =============================================================================

/**
 * Determine time period from hour of day.
 */
function getTimePeriod(hour: number): "morning" | "afternoon" | "evening" | "late-night" {
  if (hour >= TIME_PERIODS.morning.start && hour < TIME_PERIODS.morning.end) {
    return "morning";
  }
  if (hour >= TIME_PERIODS.afternoon.start && hour < TIME_PERIODS.afternoon.end) {
    return "afternoon";
  }
  if (hour >= TIME_PERIODS.evening.start && hour < TIME_PERIODS.evening.end) {
    return "evening";
  }
  return "late-night";
}

/**
 * Get hour range string for a time period.
 */
function getHourRange(period: keyof typeof TIME_PERIODS): string {
  const { start, end } = TIME_PERIODS[period];
  if (period === "late-night") {
    return "9pm-6am";
  }
  return `${start > 12 ? start - 12 : start}${start >= 12 ? "pm" : "am"}-${end > 12 ? end - 12 : end}${end >= 12 ? "pm" : "am"}`;
}

// =============================================================================
// RECENCY WEIGHTING
// =============================================================================

/**
 * Calculate recency weight for an event.
 * More recent events get higher weight.
 *
 * @param eventTime - Event timestamp
 * @param now - Current time
 * @param windowHours - Analysis window in hours
 * @returns Weight between 0.5 and 1.0
 */
function getRecencyWeight(eventTime: number, now: number, windowHours: number): number {
  const ageHours = (now - eventTime) / (1000 * 60 * 60);
  const normalized = Math.min(1, ageHours / windowHours);
  // Linear decay from 1.0 to 0.5
  return 1 - (normalized * 0.5);
}

// =============================================================================
// SIGNAL AGGREGATION
// =============================================================================

/**
 * Aggregate events by emotion.
 */
function aggregateByEmotion(
  events: InterpretedEvent[],
  windowHours: number,
  now: number
): AggregatedSignal[] {
  const emotionData: Map<InterpretedEmotion, {
    count: number;
    confidenceSum: number;
    weightedSum: number;
    recent24h: number;
    recent72h: number;
  }> = new Map();

  const hours24 = 24 * 60 * 60 * 1000;
  const hours72 = 72 * 60 * 60 * 1000;

  for (const { event, interpretation } of events) {
    const emotion = interpretation.primaryEmotion;
    const confidence = interpretation.confidence;
    const recencyWeight = getRecencyWeight(event.createdAt, now, windowHours);
    const age = now - event.createdAt;

    const existing = emotionData.get(emotion) || {
      count: 0,
      confidenceSum: 0,
      weightedSum: 0,
      recent24h: 0,
      recent72h: 0,
    };

    existing.count++;
    existing.confidenceSum += confidence;
    existing.weightedSum += confidence * recencyWeight;

    if (age <= hours24) existing.recent24h++;
    if (age <= hours72) existing.recent72h++;

    emotionData.set(emotion, existing);
  }

  const signals: AggregatedSignal[] = [];
  const totalEvents = events.length;

  for (const [emotion, data] of emotionData) {
    const avgConfidence = data.confidenceSum / data.count;
    // Density = events per day in the 72h window
    const recentDensity = data.recent72h / 3;

    signals.push({
      emotion,
      frequency: data.count,
      recentDensity,
      confidence: avgConfidence * (data.count / totalEvents),
    });
  }

  // Sort by weighted frequency (descending)
  return signals.sort((a, b) => {
    const scoreA = a.frequency * a.confidence;
    const scoreB = b.frequency * b.confidence;
    return scoreB - scoreA;
  });
}

/**
 * Aggregate events by time of day.
 */
function aggregateByTimeOfDay(events: InterpretedEvent[]): TimeCluster[] {
  const periodData: Map<string, {
    emotions: Map<InterpretedEmotion, number>;
    count: number;
  }> = new Map();

  for (const { event, interpretation } of events) {
    const hour = event.metadata.hourOfDay;
    const period = getTimePeriod(hour);
    const emotion = interpretation.primaryEmotion;

    const existing = periodData.get(period) || {
      emotions: new Map(),
      count: 0,
    };

    existing.count++;
    existing.emotions.set(emotion, (existing.emotions.get(emotion) || 0) + 1);
    periodData.set(period, existing);
  }

  const clusters: TimeCluster[] = [];

  for (const [period, data] of periodData) {
    // Find dominant emotions (top 2)
    const sortedEmotions = [...data.emotions.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([emotion]) => emotion);

    clusters.push({
      period: period as TimeCluster["period"],
      hourRange: getHourRange(period as keyof typeof TIME_PERIODS),
      dominantEmotions: sortedEmotions,
      eventCount: data.count,
    });
  }

  return clusters.sort((a, b) => b.eventCount - a.eventCount);
}

/**
 * Aggregate events by day of week.
 */
function aggregateByDayOfWeek(events: InterpretedEvent[]): DayPattern[] {
  const dayData: Map<number, {
    emotions: Map<InterpretedEmotion, number>;
    count: number;
  }> = new Map();

  for (const { event, interpretation } of events) {
    const day = event.metadata.dayOfWeek;
    const emotion = interpretation.primaryEmotion;

    const existing = dayData.get(day) || {
      emotions: new Map(),
      count: 0,
    };

    existing.count++;
    existing.emotions.set(emotion, (existing.emotions.get(emotion) || 0) + 1);
    dayData.set(day, existing);
  }

  const patterns: DayPattern[] = [];

  for (let day = 0; day < 7; day++) {
    const data = dayData.get(day);

    if (data) {
      // Find dominant emotion
      let dominantEmotion: InterpretedEmotion | null = null;
      let maxCount = 0;

      for (const [emotion, count] of data.emotions) {
        if (count > maxCount) {
          maxCount = count;
          dominantEmotion = emotion;
        }
      }

      patterns.push({
        dayOfWeek: day,
        dayName: DAY_NAMES[day],
        dominantEmotion,
        eventCount: data.count,
      });
    } else {
      patterns.push({
        dayOfWeek: day,
        dayName: DAY_NAMES[day],
        dominantEmotion: null,
        eventCount: 0,
      });
    }
  }

  return patterns;
}

// =============================================================================
// PATTERN DESCRIPTION GENERATION
// =============================================================================

/**
 * Generate human-readable pattern descriptions.
 */
function generateDescriptions(
  signals: AggregatedSignal[],
  timeClusters: TimeCluster[],
  dayPatterns: DayPattern[]
): string[] {
  const descriptions: string[] = [];

  // Dominant emotion
  if (signals.length > 0 && signals[0].frequency >= 3) {
    const top = signals[0];
    descriptions.push(
      `${top.emotion.charAt(0).toUpperCase() + top.emotion.slice(1)} appears most frequently in your recent logs.`
    );
  }

  // Time clustering
  const significantClusters = timeClusters.filter((c) => c.eventCount >= 3);
  for (const cluster of significantClusters.slice(0, 2)) {
    if (cluster.dominantEmotions.length > 0) {
      descriptions.push(
        `${cluster.dominantEmotions[0]} events tend to cluster in the ${cluster.period} (${cluster.hourRange}).`
      );
    }
  }

  // Day patterns
  const activeDays = dayPatterns.filter((d) => d.eventCount >= 2);
  const maxDay = activeDays.reduce(
    (max, d) => (d.eventCount > max.eventCount ? d : max),
    activeDays[0]
  );

  if (maxDay && maxDay.eventCount >= 3) {
    descriptions.push(
      `${maxDay.dayName}s show the most behavioral logging activity.`
    );
  }

  // Rising density warning
  if (signals.length > 0) {
    const highDensity = signals.filter((s) => s.recentDensity > 2);
    for (const sig of highDensity.slice(0, 1)) {
      descriptions.push(
        `${sig.emotion.charAt(0).toUpperCase() + sig.emotion.slice(1)} events have been more frequent lately.`
      );
    }
  }

  return descriptions;
}

// =============================================================================
// MAIN AGGREGATION FUNCTION
// =============================================================================

/**
 * Aggregate interpreted events to surface behavioral patterns.
 *
 * @param events - Raw events from storage
 * @param interpretations - Interpretation results (must match events by index)
 * @param windowHours - Analysis window in hours (default: 168 = 1 week)
 * @returns Aggregation result with patterns and descriptions
 */
export function aggregatePatterns(
  events: BehaviorEvent[],
  interpretations: InterpretationResult[],
  windowHours = 168
): AggregationResult {
  const now = Date.now();
  const windowStart = now - windowHours * 60 * 60 * 1000;

  // Combine events with interpretations and filter
  const interpretedEvents: InterpretedEvent[] = [];

  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    const interpretation = interpretations[i];

    // Skip if outside window
    if (event.createdAt < windowStart) continue;

    // Skip if confidence too low
    if (interpretation.confidence < MIN_EVENT_CONFIDENCE) continue;

    interpretedEvents.push({ event, interpretation });
  }

  // Handle insufficient data
  if (interpretedEvents.length < MIN_EVENTS_FOR_ANALYSIS) {
    return {
      signals: [],
      timeClusters: [],
      dayPatterns: [],
      descriptions: [
        "Not enough data yet to identify patterns. Keep logging to build your behavioral profile.",
      ],
      confidence: 0,
      windowHours,
      eventCount: interpretedEvents.length,
    };
  }

  // Perform aggregations
  const signals = aggregateByEmotion(interpretedEvents, windowHours, now);
  const timeClusters = aggregateByTimeOfDay(interpretedEvents);
  const dayPatterns = aggregateByDayOfWeek(interpretedEvents);
  const descriptions = generateDescriptions(signals, timeClusters, dayPatterns);

  // Calculate overall confidence
  const avgEventConfidence =
    interpretedEvents.reduce((sum, e) => sum + e.interpretation.confidence, 0) /
    interpretedEvents.length;

  const dataSufficiency = Math.min(
    1,
    interpretedEvents.length / MIN_EVENTS_HIGH_CONFIDENCE
  );

  const confidence = avgEventConfidence * dataSufficiency;

  return {
    signals,
    timeClusters,
    dayPatterns,
    descriptions,
    confidence,
    windowHours,
    eventCount: interpretedEvents.length,
  };
}

/**
 * Get rolling density for a specific emotion.
 *
 * @param events - Events to analyze
 * @param interpretations - Interpretation results
 * @param emotion - Emotion to check
 * @param hoursBack - Window in hours
 * @returns Events per day in the window
 */
export function getEmotionDensity(
  events: BehaviorEvent[],
  interpretations: InterpretationResult[],
  emotion: InterpretedEmotion,
  hoursBack = 72
): number {
  const now = Date.now();
  const windowStart = now - hoursBack * 60 * 60 * 1000;

  let count = 0;

  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    const interpretation = interpretations[i];

    if (
      event.createdAt >= windowStart &&
      interpretation.primaryEmotion === emotion &&
      interpretation.confidence >= MIN_EVENT_CONFIDENCE
    ) {
      count++;
    }
  }

  return count / (hoursBack / 24);
}

/**
 * Check if an emotion is trending upward.
 *
 * @param events - Events to analyze
 * @param interpretations - Interpretation results
 * @param emotion - Emotion to check
 * @returns true if recent density > older density
 */
export function isEmotionTrending(
  events: BehaviorEvent[],
  interpretations: InterpretationResult[],
  emotion: InterpretedEmotion
): boolean {
  const recent = getEmotionDensity(events, interpretations, emotion, 48);
  const older = getEmotionDensity(events, interpretations, emotion, 168);

  return recent > older * 1.5; // 50% increase threshold
}
