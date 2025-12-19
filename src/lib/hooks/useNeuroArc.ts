/**
 * useNeuroArc - Orchestration Hook for NeuroArc Intelligence
 *
 * PURPOSE:
 * This is the SINGLE interface between UI and backend intelligence.
 * It fetches, interprets, and aggregates behavioral data, exposing
 * UI-ready outputs with proper data sufficiency handling.
 *
 * WHY UI MUST NOT COMPUTE INTELLIGENCE:
 * - Prevents logic duplication across pages
 * - Ensures consistent data sufficiency rules
 * - Centralizes confidence thresholds
 * - Makes testing and maintenance easier
 * - Keeps UI components presentation-only
 *
 * HOW THIS PREVENTS LOGIC DUPLICATION:
 * - All interpretation happens here, not in components
 * - All pattern aggregation happens here
 * - All sufficiency rules are enforced here
 * - UI only renders what this hook provides
 *
 * DATA FLOW:
 * 1. Fetch events from IndexedDB
 * 2. Sort by createdAt
 * 3. Interpret each event
 * 4. Filter by confidence >= 0.6
 * 5. Apply sufficiency rules
 * 6. Conditionally compute derived outputs
 *
 * TODO: Real-time updates via IndexedDB observers (future prompt)
 * TODO: Background recomputation with Web Workers (future prompt)
 * TODO: Optional AI fallback for enhanced insights (future prompt)
 */

import { useState, useEffect, useMemo, useCallback } from "react";

// Storage imports
import { getAllEvents, type BehaviorEvent } from "../storage/eventStore";

// Intelligence imports
import { interpretEvent, type InterpretationResult } from "../intelligence";

// Pattern imports
import {
  aggregatePatterns,
  calculateCognitiveLoad,
  analyzeEarlyWarnings,
  generateWeeklySummary,
  type AggregatedSignal,
  type CognitiveLoadResult,
  type EarlyWarning,
  type WeeklySummary,
  MIN_EVENT_CONFIDENCE,
} from "../patterns";

// =============================================================================
// CONSTANTS - Data Sufficiency Thresholds
// =============================================================================

/** Minimum events for any analysis */
const THRESHOLD_LEARNING = 5;

/** Minimum events for full analysis */
const THRESHOLD_STABLE = 20;

// =============================================================================
// TYPES
// =============================================================================

/**
 * Data sufficiency phase.
 */
export type DataPhase = "learning" | "partial" | "stable";

/**
 * Metadata about the current data state.
 */
export interface NeuroArcMeta {
  /** Total events in storage */
  totalEvents: number;
  /** Whether there's enough data for basic analysis */
  hasEnoughData: boolean;
  /** Current data sufficiency phase */
  phase: DataPhase;
  /** Timestamp of last data refresh */
  lastUpdated: number;
}

/**
 * Complete hook return type.
 */
export interface UseNeuroArcResult {
  /** Raw events from storage */
  events: BehaviorEvent[];
  /** Interpreted events (confidence >= 0.6) */
  interpretedEvents: InterpretationResult[];

  /** Aggregated pattern signals (null if insufficient data) */
  patterns: AggregatedSignal[] | null;
  /** Cognitive load result (null if insufficient data) */
  cognitiveLoad: CognitiveLoadResult | null;
  /** Active early warnings (empty if insufficient data or none detected) */
  earlyWarnings: EarlyWarning[];
  /** Weekly summary (null if insufficient data) */
  weeklySummary: WeeklySummary | null;

  /** Metadata about data state */
  meta: NeuroArcMeta;

  /** Loading state */
  isLoading: boolean;

  /** Refresh data manually */
  refresh: () => Promise<void>;
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Determine data sufficiency phase.
 */
function determinePhase(eventCount: number): DataPhase {
  if (eventCount < THRESHOLD_LEARNING) return "learning";
  if (eventCount < THRESHOLD_STABLE) return "partial";
  return "stable";
}

/**
 * Filter interpretations by minimum confidence.
 */
function filterByConfidence(
  interpretations: InterpretationResult[]
): InterpretationResult[] {
  return interpretations.filter((i) => i.confidence >= MIN_EVENT_CONFIDENCE);
}

// =============================================================================
// MAIN HOOK
// =============================================================================

/**
 * Main orchestration hook for NeuroArc intelligence.
 *
 * This hook is the ONLY interface between UI and backend intelligence.
 * It handles all data fetching, interpretation, and aggregation.
 *
 * @returns UI-ready data with proper null handling for insufficient data
 */
export function useNeuroArc(): UseNeuroArcResult {
  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------

  const [events, setEvents] = useState<BehaviorEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(0);

  // ---------------------------------------------------------------------------
  // Data Fetching
  // ---------------------------------------------------------------------------

  const loadData = useCallback(async () => {
    setIsLoading(true);

    try {
      // Fetch all events from IndexedDB
      const storedEvents = await getAllEvents();

      // Sort by createdAt descending (newest first)
      const sortedEvents = [...storedEvents].sort(
        (a, b) => b.createdAt - a.createdAt
      );

      setEvents(sortedEvents);
      setLastUpdated(Date.now());
    } catch (error) {
      console.error("[useNeuroArc] Failed to load events:", error);
      // Fail silently - keep existing state
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load data on mount
  useEffect(() => {
    loadData();
  }, [loadData]);

  // ---------------------------------------------------------------------------
  // Interpretation (Memoized)
  // ---------------------------------------------------------------------------

  const interpretedEvents = useMemo(() => {
    if (events.length === 0) return [];

    // Interpret each event
    const interpretations: InterpretationResult[] = [];

    for (const event of events) {
      try {
        const interpretation = interpretEvent(event);
        interpretations.push(interpretation);
      } catch (error) {
        console.error("[useNeuroArc] Failed to interpret event:", error);
        // Skip this event, continue with others
      }
    }

    return interpretations;
  }, [events]);

  // Filter by confidence
  const confidentInterpretations = useMemo(
    () => filterByConfidence(interpretedEvents),
    [interpretedEvents]
  );

  // ---------------------------------------------------------------------------
  // Meta Computation
  // ---------------------------------------------------------------------------

  const meta = useMemo((): NeuroArcMeta => {
    const totalEvents = events.length;
    const phase = determinePhase(confidentInterpretations.length);
    const hasEnoughData = phase !== "learning";

    return {
      totalEvents,
      hasEnoughData,
      phase,
      lastUpdated,
    };
  }, [events.length, confidentInterpretations.length, lastUpdated]);

  // ---------------------------------------------------------------------------
  // Derived Computations (Conditional on Data Sufficiency)
  // ---------------------------------------------------------------------------

  // Pattern aggregation - available in partial and stable phases
  const patterns = useMemo((): AggregatedSignal[] | null => {
    if (meta.phase === "learning") return null;

    try {
      const result = aggregatePatterns(events, interpretedEvents);
      return result.signals;
    } catch (error) {
      console.error("[useNeuroArc] Failed to aggregate patterns:", error);
      return null;
    }
  }, [events, interpretedEvents, meta.phase]);

  // Cognitive load - only in stable phase
  const cognitiveLoad = useMemo((): CognitiveLoadResult | null => {
    if (meta.phase !== "stable") return null;

    try {
      return calculateCognitiveLoad(events, interpretedEvents);
    } catch (error) {
      console.error("[useNeuroArc] Failed to calculate cognitive load:", error);
      return null;
    }
  }, [events, interpretedEvents, meta.phase]);

  // Early warnings - only in stable phase
  const earlyWarnings = useMemo((): EarlyWarning[] => {
    if (meta.phase !== "stable") return [];

    try {
      const result = analyzeEarlyWarnings(events, interpretedEvents, cognitiveLoad);
      return result.warnings;
    } catch (error) {
      console.error("[useNeuroArc] Failed to analyze warnings:", error);
      return [];
    }
  }, [events, interpretedEvents, cognitiveLoad, meta.phase]);

  // Weekly summary - only in stable phase
  const weeklySummary = useMemo((): WeeklySummary | null => {
    if (meta.phase !== "stable") return null;

    try {
      return generateWeeklySummary(events, interpretedEvents);
    } catch (error) {
      console.error("[useNeuroArc] Failed to generate weekly summary:", error);
      return null;
    }
  }, [events, interpretedEvents, meta.phase]);

  // ---------------------------------------------------------------------------
  // Return
  // ---------------------------------------------------------------------------

  return {
    events,
    interpretedEvents: confidentInterpretations,

    patterns,
    cognitiveLoad,
    earlyWarnings,
    weeklySummary,

    meta,

    isLoading,
    refresh: loadData,
  };
}

// =============================================================================
// UTILITY HOOKS
// =============================================================================

/**
 * Hook for getting just the data phase (lightweight).
 */
export function useNeuroArcPhase(): {
  phase: DataPhase;
  isLoading: boolean;
} {
  const { meta, isLoading } = useNeuroArc();
  return { phase: meta.phase, isLoading };
}

/**
 * Hook for checking if a specific feature is available.
 */
export function useNeuroArcFeature(
  feature: "patterns" | "cognitiveLoad" | "earlyWarnings" | "weeklySummary"
): boolean {
  const { meta } = useNeuroArc();

  switch (feature) {
    case "patterns":
      return meta.phase !== "learning";
    case "cognitiveLoad":
    case "earlyWarnings":
    case "weeklySummary":
      return meta.phase === "stable";
    default:
      return false;
  }
}

// =============================================================================
// PHASE DESCRIPTIONS (For UI empty states)
// =============================================================================

/**
 * Get user-friendly description for current phase.
 */
export function getPhaseDescription(phase: DataPhase): {
  title: string;
  description: string;
  encouragement: string;
} {
  switch (phase) {
    case "learning":
      return {
        title: "Getting to Know You",
        description: "NeuroArc is learning your patterns. Keep logging to unlock insights.",
        encouragement: "Log a few more moments to see your first patterns.",
      };
    case "partial":
      return {
        title: "Building Your Profile",
        description: "Some patterns are emerging. More data will improve accuracy.",
        encouragement: "You're doing great! A few more logs will unlock full insights.",
      };
    case "stable":
      return {
        title: "Full Insights Available",
        description: "Your behavioral profile is ready with patterns, load tracking, and alerts.",
        encouragement: "Keep logging to maintain accurate insights.",
      };
  }
}

/**
 * Get progress toward next phase.
 */
export function getPhaseProgress(eventCount: number): {
  current: number;
  target: number;
  percentage: number;
  nextPhase: DataPhase | null;
} {
  if (eventCount < THRESHOLD_LEARNING) {
    return {
      current: eventCount,
      target: THRESHOLD_LEARNING,
      percentage: Math.round((eventCount / THRESHOLD_LEARNING) * 100),
      nextPhase: "partial",
    };
  }

  if (eventCount < THRESHOLD_STABLE) {
    return {
      current: eventCount,
      target: THRESHOLD_STABLE,
      percentage: Math.round((eventCount / THRESHOLD_STABLE) * 100),
      nextPhase: "stable",
    };
  }

  return {
    current: eventCount,
    target: THRESHOLD_STABLE,
    percentage: 100,
    nextPhase: null,
  };
}
