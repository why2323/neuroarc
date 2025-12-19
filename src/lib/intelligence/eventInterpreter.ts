/**
 * Event Interpreter for NeuroArc
 *
 * PURPOSE:
 * Main interpretation engine that transforms raw behavior events into
 * psychological signals with confidence scores and explanations.
 *
 * WHY RULE-BASED:
 * - Deterministic: Same input always produces same output
 * - Explainable: Every decision can be traced and explained
 * - Transparent: No hidden ML weights or black-box predictions
 * - Offline: No external API calls required
 *
 * HYBRID MODEL:
 * - Primary truth (80%): Explicit user selections (feeling chips)
 * - Secondary modifier (20%): Optional text analysis
 * - Contradiction detection: When text contradicts selection
 * - Masking detection: When language suggests emotional hiding
 *
 * THIS ENGINE DOES NOT PREDICT THE FUTURE.
 * It only interprets what a logged event likely represents.
 *
 * TODO: Cognitive Load calculation will consume interpretation results (future prompt)
 * TODO: Pattern aggregation will track interpretations over time (future prompt)
 * TODO: Early Warning thresholds will use aggregated patterns (future prompt)
 */

import type { BehaviorEvent } from "../storage/eventStore";
import type { InterpretedEmotion, InterpretationResult } from "./types";
import { FEELING_TO_EMOTION } from "./keywordMap";
import { analyzeText } from "./textAnalyzer";

// =============================================================================
// CONSTANTS
// =============================================================================

/** Base confidence from explicit selection (primary truth) */
const SELECTION_WEIGHT = 0.8;

/** Maximum influence from text analysis */
const TEXT_WEIGHT = 0.2;

/** Minimum allowed confidence (never output below this) */
const MIN_CONFIDENCE = 0.5;

/** Maximum allowed confidence (never output 1.0) */
const MAX_CONFIDENCE = 0.98;

/** Default confidence when no selection AND no text */
const DEFAULT_LOW_CONFIDENCE = 0.55;

// =============================================================================
// SELECTION INTERPRETATION
// =============================================================================

/**
 * Map a user's feeling chip selection to a canonical emotion.
 * Falls back to neutral if unknown.
 */
function mapFeelingToEmotion(feeling: string): InterpretedEmotion {
  const normalized = feeling.toLowerCase().trim();

  // Direct lookup
  if (normalized in FEELING_TO_EMOTION) {
    return FEELING_TO_EMOTION[normalized];
  }

  // Partial match (for slight variations)
  for (const [key, emotion] of Object.entries(FEELING_TO_EMOTION)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return emotion;
    }
  }

  // Unknown feeling - log for future mapping
  console.warn(`[NeuroArc] Unknown feeling chip: "${feeling}" - defaulting to neutral`);
  return "neutral";
}

/**
 * Get the dominant emotion from multiple selections.
 * Priority: first selection wins (user's primary choice).
 * Also returns all emotions as potential modifiers.
 */
function interpretSelections(selectedFeelings: string[]): {
  primary: InterpretedEmotion;
  allEmotions: InterpretedEmotion[];
} {
  if (selectedFeelings.length === 0) {
    return { primary: "neutral", allEmotions: [] };
  }

  const emotions = selectedFeelings.map(mapFeelingToEmotion);
  const primary = emotions[0]; // First selection is primary
  const uniqueEmotions = [...new Set(emotions)];

  return { primary, allEmotions: uniqueEmotions };
}

// =============================================================================
// CONTRADICTION DETECTION
// =============================================================================

/**
 * Check if text-detected emotions contradict the selected emotion.
 *
 * Contradiction occurs when:
 * - Text detects a clearly different emotional valence
 * - e.g., selection = "motivated" but text mentions "exhausted"
 *
 * Compatible pairs are NOT contradictions:
 * - stress + anxiety (both negative)
 * - motivation + content (both positive)
 */
function detectContradiction(
  primaryEmotion: InterpretedEmotion,
  textEmotions: InterpretedEmotion[]
): boolean {
  if (textEmotions.length === 0) return false;

  // Define valence categories
  const negativeEmotions: InterpretedEmotion[] = ["stress", "fatigue", "anxiety", "avoidance"];
  const positiveEmotions: InterpretedEmotion[] = ["motivation", "content"];
  const impulsiveEmotions: InterpretedEmotion[] = ["impulse"];

  const primaryIsNegative = negativeEmotions.includes(primaryEmotion);
  const primaryIsPositive = positiveEmotions.includes(primaryEmotion);
  const primaryIsImpulsive = impulsiveEmotions.includes(primaryEmotion);

  for (const textEmotion of textEmotions) {
    // Skip if same emotion or neutral
    if (textEmotion === primaryEmotion || textEmotion === "neutral") continue;

    const textIsNegative = negativeEmotions.includes(textEmotion);
    const textIsPositive = positiveEmotions.includes(textEmotion);

    // Contradiction: positive selection but negative text (or vice versa)
    if (primaryIsPositive && textIsNegative) return true;
    if (primaryIsNegative && textIsPositive) return true;

    // Impulse contradicts motivation/content (different constructs)
    if (primaryIsImpulsive && textIsPositive) return true;
    if (primaryIsPositive && impulsiveEmotions.includes(textEmotion)) return true;
  }

  return false;
}

// =============================================================================
// EXPLANATION GENERATION
// =============================================================================

/**
 * Generate a human-readable explanation of the interpretation.
 * Must explain: selection contribution, text contribution, confidence changes,
 * and any masking/contradiction detected.
 */
function generateExplanation(params: {
  hasSelection: boolean;
  hasText: boolean;
  primaryEmotion: InterpretedEmotion;
  textEmotions: InterpretedEmotion[];
  confidence: number;
  confidenceModifier: number;
  contradictionDetected: boolean;
  maskingDetected: boolean;
  intensityLevel: "low" | "normal" | "high";
}): string {
  const parts: string[] = [];

  // Selection contribution
  if (params.hasSelection) {
    parts.push(`Your selected feeling points to ${params.primaryEmotion}.`);
  } else {
    parts.push("No specific feeling was selected.");
  }

  // Text contribution
  if (params.hasText) {
    if (params.textEmotions.length > 0) {
      const textEmotionStr = params.textEmotions.join(", ");
      if (params.confidenceModifier > 0) {
        parts.push(`Your notes reinforced this, also suggesting ${textEmotionStr}.`);
      } else if (params.confidenceModifier < 0) {
        parts.push(`Your notes introduced some uncertainty, mentioning ${textEmotionStr}.`);
      } else {
        parts.push(`Your notes also reference ${textEmotionStr}.`);
      }
    } else {
      parts.push("Your notes didn't contain strong emotional signals.");
    }

    // Intensity
    if (params.intensityLevel === "high") {
      parts.push("The language suggests strong intensity.");
    } else if (params.intensityLevel === "low") {
      parts.push("The language suggests mild intensity.");
    }
  }

  // Contradiction
  if (params.contradictionDetected) {
    parts.push("There may be a mismatch between your selection and your words.");
  }

  // Masking
  if (params.maskingDetected) {
    parts.push("Some wording suggests you might be downplaying how you feel.");
  }

  // Low confidence warning
  if (params.confidence < 0.7) {
    if (!params.hasSelection && !params.hasText) {
      parts.push("Adding more detail next time will help us understand better.");
    } else {
      parts.push("Confidence is moderate due to mixed signals.");
    }
  }

  return parts.join(" ");
}

// =============================================================================
// MAIN INTERPRETATION FUNCTION
// =============================================================================

/**
 * Interpret a behavior event into psychological signals.
 *
 * LOGIC FLOW:
 * 1. Primary emotion from selectedFeelings (first = dominant)
 * 2. Base confidence = 0.8
 * 3. Run text analysis if optionalText exists
 * 4. Apply modifiers (±0.2 max)
 * 5. Detect contradiction (text ≠ selection)
 * 6. Detect masking (masking phrases OR contradiction + dampeners)
 * 7. Clamp confidence (0.5 - 0.98)
 * 8. Generate explanation
 *
 * @param event - Raw behavior event from storage
 * @returns Complete interpretation result
 *
 * TEST SCENARIOS (inline):
 *
 * Scenario 1: Selection only
 * - Input: selectedFeelings = ["stressed"], optionalText = undefined
 * - Output: primaryEmotion = "stress", confidence ≈ 0.8
 *
 * Scenario 2: Selection + reinforcing text
 * - Input: selectedFeelings = ["tired"], optionalText = "so exhausted today"
 * - Output: primaryEmotion = "fatigue", confidence > 0.8 (boosted)
 *
 * Scenario 3: Contradiction
 * - Input: selectedFeelings = ["motivated"], optionalText = "actually feeling dead inside"
 * - Output: primaryEmotion = "motivation", contradictionDetected = true
 *
 * Scenario 4: Masking
 * - Input: selectedFeelings = ["fine"], optionalText = "I'm fine I guess, could be worse"
 * - Output: maskingDetected = true, reduced confidence
 *
 * Scenario 5: No input
 * - Input: selectedFeelings = [], optionalText = ""
 * - Output: primaryEmotion = "neutral", low confidence, encouraging explanation
 */
export function interpretEvent(event: BehaviorEvent): InterpretationResult {
  const { selectedFeelings, optionalText } = event;

  const hasSelection = selectedFeelings.length > 0;
  const hasText = Boolean(optionalText && optionalText.trim().length > 0);

  // Step 1: Interpret selections
  const { primary: primaryFromSelection, allEmotions: selectionEmotions } =
    interpretSelections(selectedFeelings);

  // Step 2: Set base confidence
  let confidence = hasSelection ? SELECTION_WEIGHT : DEFAULT_LOW_CONFIDENCE;

  // Step 3: Analyze text (if exists)
  const textAnalysis = hasText ? analyzeText(optionalText!) : null;
  const textEmotions = textAnalysis?.detectedEmotions ?? [];

  // Step 4: Apply text modifiers to confidence
  let confidenceModifier = 0;
  if (textAnalysis) {
    confidenceModifier = textAnalysis.confidenceModifier * TEXT_WEIGHT;
    confidence += confidenceModifier;
  }

  // Step 5: Detect contradiction
  const contradictionDetected = hasSelection
    ? detectContradiction(primaryFromSelection, textEmotions)
    : false;

  // Contradiction reduces confidence
  if (contradictionDetected) {
    confidence -= 0.1;
  }

  // Step 6: Detect masking
  const textMasking = textAnalysis?.maskingDetected ?? false;
  const maskingWithContradiction =
    contradictionDetected &&
    textAnalysis?.negationDetected;
  const maskingDetected = textMasking || Boolean(maskingWithContradiction);

  // Masking further reduces confidence
  if (maskingDetected && !contradictionDetected) {
    confidence -= 0.05;
  }

  // Step 7: Determine final primary emotion
  // Selection takes priority; if no selection, use text; if neither, neutral
  let primaryEmotion: InterpretedEmotion;
  if (hasSelection) {
    primaryEmotion = primaryFromSelection;
  } else if (textEmotions.length > 0) {
    primaryEmotion = textEmotions[0];
    confidence += 0.1; // Boost slightly since we have SOME signal
  } else {
    primaryEmotion = "neutral";
  }

  // Step 8: Clamp confidence
  confidence = Math.max(MIN_CONFIDENCE, Math.min(MAX_CONFIDENCE, confidence));

  // Step 9: Collect modifiers (secondary emotions)
  const modifiers: InterpretedEmotion[] = [
    ...selectionEmotions.filter((e) => e !== primaryEmotion),
    ...textEmotions.filter((e) => e !== primaryEmotion && !selectionEmotions.includes(e)),
  ];

  // Step 10: Generate explanation
  const explanation = generateExplanation({
    hasSelection,
    hasText,
    primaryEmotion,
    textEmotions,
    confidence,
    confidenceModifier,
    contradictionDetected,
    maskingDetected,
    intensityLevel: textAnalysis?.intensityLevel ?? "normal",
  });

  return {
    primaryEmotion,
    confidence,
    derivedFrom: {
      selectionWeight: hasSelection ? SELECTION_WEIGHT : 0,
      textWeight: hasText ? TEXT_WEIGHT : 0,
    },
    modifiers,
    contradictionDetected,
    maskingDetected,
    explanation,
  };
}

// =============================================================================
// BATCH INTERPRETATION
// =============================================================================

/**
 * Interpret multiple events (useful for dashboard views).
 * Returns interpretations in the same order as input events.
 */
export function interpretEvents(events: BehaviorEvent[]): InterpretationResult[] {
  return events.map(interpretEvent);
}

// =============================================================================
// UTILITY EXPORTS
// =============================================================================

/**
 * Get a simplified confidence label for UI display.
 */
export function getConfidenceLabel(confidence: number): string {
  if (confidence >= 0.85) return "high";
  if (confidence >= 0.7) return "moderate";
  return "low";
}

/**
 * Check if an interpretation suggests the user needs attention.
 * Does NOT predict future - only flags current state signals.
 */
export function flagsAttention(result: InterpretationResult): boolean {
  const concerningEmotions: InterpretedEmotion[] = ["stress", "anxiety", "impulse"];

  return (
    concerningEmotions.includes(result.primaryEmotion) ||
    result.maskingDetected ||
    (result.contradictionDetected && result.confidence < 0.7)
  );
}
