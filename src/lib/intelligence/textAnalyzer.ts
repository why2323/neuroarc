/**
 * Text Analyzer for NeuroArc
 *
 * PURPOSE:
 * Analyzes optional user text input to detect emotions, modifiers, and masking.
 * This is a secondary signal that supplements explicit user selections.
 *
 * WHY RULE-BASED:
 * - No NLP libraries or ML models
 * - Deterministic keyword matching
 * - Transparent and auditable
 * - Works offline
 *
 * KEY CONSTRAINTS:
 * - Text analysis can only modify confidence by ±0.2 max
 * - Text NEVER overrides explicit user selections
 * - All detection is keyword-based, not probabilistic
 *
 * TODO: Cognitive Load calculation may weight recent text patterns (future prompt)
 * TODO: Pattern aggregation may track keyword frequency over time (future prompt)
 */

import type { InterpretedEmotion, TextAnalysisResult } from "./types";
import {
  KEYWORD_MAP,
  INTENSITY_BOOSTERS,
  CONFIDENCE_DAMPENERS,
  MASKING_PHRASES,
  NEGATION_WORDS,
  NEGATION_WINDOW,
} from "./keywordMap";

// =============================================================================
// TEXT NORMALIZATION
// =============================================================================

/**
 * Normalize text for analysis:
 * - Lowercase
 * - Remove punctuation (preserve spaces)
 * - Collapse multiple spaces
 */
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ") // Remove punctuation
    .replace(/\s+/g, " ") // Collapse spaces
    .trim();
}

/**
 * Tokenize normalized text into words.
 */
function tokenize(text: string): string[] {
  return text.split(" ").filter((t) => t.length > 0);
}

// =============================================================================
// NEGATION DETECTION
// =============================================================================

/**
 * Check if a keyword at a given position is negated.
 * Looks backward within NEGATION_WINDOW tokens for negation words.
 *
 * @param tokens - Array of tokens
 * @param keywordIndex - Index of the keyword being checked
 * @returns true if keyword is negated
 *
 * TEST CASES (inline):
 * - "not stressed" → stressed is negated ✓
 * - "wasn't tired" → tired is negated ✓
 * - "no longer anxious" → anxious is negated ✓
 * - "I am very stressed" → stressed is NOT negated ✓
 * - "not sure if stressed" → "stressed" at index 4, "not" at index 0 → within window ✓
 */
function isNegated(tokens: string[], keywordIndex: number): boolean {
  const windowStart = Math.max(0, keywordIndex - NEGATION_WINDOW);

  for (let i = windowStart; i < keywordIndex; i++) {
    const token = tokens[i];
    // Check single-word negations
    if (NEGATION_WORDS.includes(token)) {
      return true;
    }
  }

  // Check multi-word negations in the text before keyword
  const precedingText = tokens.slice(windowStart, keywordIndex).join(" ");
  const multiWordNegations = NEGATION_WORDS.filter((n) => n.includes(" "));
  for (const negation of multiWordNegations) {
    if (precedingText.includes(negation)) {
      return true;
    }
  }

  return false;
}

// =============================================================================
// KEYWORD MATCHING
// =============================================================================

interface KeywordMatch {
  emotion: InterpretedEmotion;
  keyword: string;
  negated: boolean;
  position: number;
}

/**
 * Find all emotion keyword matches in the text.
 * Handles both single words and multi-word phrases.
 */
function findKeywordMatches(normalizedText: string, tokens: string[]): KeywordMatch[] {
  const matches: KeywordMatch[] = [];

  for (const [emotion, keywords] of Object.entries(KEYWORD_MAP)) {
    const allKeywords = [...keywords.core, ...keywords.slang, ...keywords.phrases];

    for (const keyword of allKeywords) {
      const normalizedKeyword = keyword.toLowerCase();
      const keywordTokens = normalizedKeyword.split(" ");

      if (keywordTokens.length === 1) {
        // Single-word keyword
        const index = tokens.indexOf(normalizedKeyword);
        if (index !== -1) {
          matches.push({
            emotion: emotion as InterpretedEmotion,
            keyword: normalizedKeyword,
            negated: isNegated(tokens, index),
            position: index,
          });
        }
      } else {
        // Multi-word phrase
        if (normalizedText.includes(normalizedKeyword)) {
          // Find position of first word for negation check
          const firstWord = keywordTokens[0];
          const index = tokens.indexOf(firstWord);
          matches.push({
            emotion: emotion as InterpretedEmotion,
            keyword: normalizedKeyword,
            negated: index !== -1 ? isNegated(tokens, index) : false,
            position: index !== -1 ? index : 0,
          });
        }
      }
    }
  }

  return matches;
}

// =============================================================================
// MODIFIER DETECTION
// =============================================================================

interface ModifierResult {
  hasIntensityBoosters: boolean;
  hasDampeners: boolean;
  boosterCount: number;
  dampenerCount: number;
}

/**
 * Detect intensity boosters and confidence dampeners in text.
 */
function detectModifiers(normalizedText: string, tokens: string[]): ModifierResult {
  let boosterCount = 0;
  let dampenerCount = 0;

  // Check single-word and multi-word boosters
  for (const booster of INTENSITY_BOOSTERS) {
    const normalizedBooster = booster.toLowerCase();
    if (normalizedBooster.includes(" ")) {
      if (normalizedText.includes(normalizedBooster)) {
        boosterCount++;
      }
    } else if (tokens.includes(normalizedBooster)) {
      boosterCount++;
    }
  }

  // Check single-word and multi-word dampeners
  for (const dampener of CONFIDENCE_DAMPENERS) {
    const normalizedDampener = dampener.toLowerCase();
    if (normalizedDampener.includes(" ")) {
      if (normalizedText.includes(normalizedDampener)) {
        dampenerCount++;
      }
    } else if (tokens.includes(normalizedDampener)) {
      dampenerCount++;
    }
  }

  return {
    hasIntensityBoosters: boosterCount > 0,
    hasDampeners: dampenerCount > 0,
    boosterCount,
    dampenerCount,
  };
}

// =============================================================================
// MASKING DETECTION
// =============================================================================

/**
 * Detect masking phrases in text.
 * Returns true if any masking language is found.
 */
function detectMasking(normalizedText: string): boolean {
  for (const phrase of MASKING_PHRASES) {
    if (normalizedText.includes(phrase.toLowerCase())) {
      return true;
    }
  }
  return false;
}

// =============================================================================
// MAIN ANALYSIS FUNCTION
// =============================================================================

/**
 * Analyze optional text input for emotional signals.
 *
 * This is a PURE FUNCTION with no side effects.
 *
 * @param text - Raw user text input
 * @returns Analysis result with detected emotions and modifiers
 *
 * BEHAVIOR:
 * - Case-insensitive matching
 * - Punctuation is ignored
 * - Multi-word phrases are supported
 * - Negation suppresses emotion detection
 * - Confidence modifier is clamped to ±0.2
 *
 * TEST CASES (inline):
 *
 * Negation tests:
 * - analyzeText("not stressed at all") → stress NOT in detectedEmotions ✓
 * - analyzeText("wasn't tired yesterday") → fatigue NOT in detectedEmotions ✓
 * - analyzeText("I am stressed") → stress IN detectedEmotions ✓
 *
 * Slang tests:
 * - analyzeText("feeling fried today") → stress IN detectedEmotions ✓
 * - analyzeText("lowkey panicking rn") → anxiety IN detectedEmotions ✓
 * - analyzeText("yolo buying stuff") → impulse IN detectedEmotions ✓
 *
 * Contradiction test setup (for eventInterpreter):
 * - If selection = "motivated" but text = "actually feeling super tired"
 *   → fatigue detected in text, contradiction flagged by interpreter
 */
export function analyzeText(text: string): TextAnalysisResult {
  // Handle empty or whitespace-only input
  if (!text || text.trim().length === 0) {
    return {
      detectedEmotions: [],
      confidenceModifier: 0,
      maskingDetected: false,
      intensityLevel: "normal",
      negationDetected: false,
    };
  }

  const normalizedText = normalizeText(text);
  const tokens = tokenize(normalizedText);

  // Find all keyword matches
  const matches = findKeywordMatches(normalizedText, tokens);

  // Separate negated from non-negated matches
  const negatedMatches = matches.filter((m) => m.negated);
  const validMatches = matches.filter((m) => !m.negated);

  // Extract unique detected emotions (non-negated only)
  const detectedEmotions: InterpretedEmotion[] = [
    ...new Set(validMatches.map((m) => m.emotion)),
  ];

  // Detect modifiers
  const modifiers = detectModifiers(normalizedText, tokens);

  // Detect masking
  const maskingDetected = detectMasking(normalizedText);

  // Calculate confidence modifier (capped at ±0.2)
  let confidenceModifier = 0;

  // Boosters increase confidence (max +0.15)
  if (modifiers.hasIntensityBoosters) {
    confidenceModifier += Math.min(0.15, modifiers.boosterCount * 0.05);
  }

  // Dampeners decrease confidence (max -0.1)
  if (modifiers.hasDampeners) {
    confidenceModifier -= Math.min(0.1, modifiers.dampenerCount * 0.05);
  }

  // Masking decreases confidence
  if (maskingDetected) {
    confidenceModifier -= 0.05;
  }

  // Negation reduces confidence (indicates complexity)
  if (negatedMatches.length > 0) {
    confidenceModifier -= 0.05;
  }

  // If emotions detected, slight boost
  if (detectedEmotions.length > 0) {
    confidenceModifier += 0.05;
  }

  // Clamp to ±0.2
  confidenceModifier = Math.max(-0.2, Math.min(0.2, confidenceModifier));

  // Determine intensity level
  let intensityLevel: "low" | "normal" | "high" = "normal";
  if (modifiers.boosterCount >= 2) {
    intensityLevel = "high";
  } else if (modifiers.hasDampeners && !modifiers.hasIntensityBoosters) {
    intensityLevel = "low";
  }

  return {
    detectedEmotions,
    confidenceModifier,
    maskingDetected,
    intensityLevel,
    negationDetected: negatedMatches.length > 0,
  };
}

// =============================================================================
// UTILITY EXPORTS
// =============================================================================

/**
 * Check if a specific emotion keyword exists in text (for targeted checks).
 */
export function textContainsEmotion(
  text: string,
  emotion: InterpretedEmotion
): boolean {
  const result = analyzeText(text);
  return result.detectedEmotions.includes(emotion);
}

/**
 * Get a simple summary of text analysis (for debugging/logging).
 */
export function getAnalysisSummary(text: string): string {
  const result = analyzeText(text);
  const parts: string[] = [];

  if (result.detectedEmotions.length > 0) {
    parts.push(`emotions: ${result.detectedEmotions.join(", ")}`);
  }
  if (result.maskingDetected) {
    parts.push("masking detected");
  }
  if (result.negationDetected) {
    parts.push("negation detected");
  }
  parts.push(`intensity: ${result.intensityLevel}`);
  parts.push(`confidence modifier: ${result.confidenceModifier.toFixed(2)}`);

  return parts.join(" | ");
}
