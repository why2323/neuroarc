/**
 * Event Store for NeuroArc
 *
 * This module provides the CRUD operations for behavioral events stored in IndexedDB.
 * It serves as the single source of truth for raw event memory.
 *
 * WHAT THIS LAYER DOES:
 * - Stores raw behavioral events with minimal structure
 * - Computes deterministic metadata (time-based only)
 * - Provides read/write access for all pages
 *
 * WHAT THIS LAYER DOES NOT DO:
 * - No keyword analysis
 * - No confidence scoring
 * - No predictions or pattern detection
 * - No psychology logic
 *
 * TODO: Intelligence will be added in future modules:
 * - keyword analysis (future prompt)
 * - confidence scoring (future prompt)
 * - pattern detection (future prompt)
 */

import {
  isIndexedDBAvailable,
  withEventsStore,
  getAllFromStore,
} from "./indexedDb";

// =============================================================================
// CANONICAL EVENT SCHEMA (Single Source of Truth for Storage)
// =============================================================================

/**
 * Event metadata computed automatically when storing events.
 * Contains only deterministic, time-based information.
 */
export interface BehaviorEventMetadata {
  /** Hour of day when event occurred (0-23) */
  hourOfDay: number;
  /** Day of week when event occurred (0-6, Sunday = 0) */
  dayOfWeek: number;
  /** Minutes since the last event was logged (undefined if first event) */
  minutesSinceLast?: number;
}

/**
 * Canonical schema for behavioral events stored in IndexedDB.
 * This is raw memory only - no derived psychology or inferred emotions.
 */
export interface BehaviorEvent {
  /** Unique identifier for the event */
  id: string;
  /** Unix timestamp in milliseconds when event was created */
  createdAt: number;
  /** Type of behavior event (matches UI selection options) */
  eventType: string;
  /** Emotional valence of the event */
  valence: "positive" | "negative" | "neutral";
  /** User-selected feeling chips */
  selectedFeelings: string[];
  /** Optional raw user input text (stored as-is, no processing) */
  optionalText?: string;
  /** Automatically computed metadata */
  metadata: BehaviorEventMetadata;
}

/**
 * Input for creating a new event (without auto-computed fields)
 */
export interface BehaviorEventInput {
  id: string;
  eventType: string;
  valence: "positive" | "negative" | "neutral";
  selectedFeelings: string[];
  optionalText?: string;
}

// =============================================================================
// METADATA COMPUTATION
// =============================================================================

/**
 * Compute time-based metadata for an event.
 * This runs inside the store layer, not in UI.
 *
 * @param timestamp - Unix timestamp in ms for the event
 * @param lastEventTimestamp - Optional timestamp of the previous event
 * @returns Computed metadata object
 */
function computeMetadata(
  timestamp: number,
  lastEventTimestamp?: number
): BehaviorEventMetadata {
  const date = new Date(timestamp);

  const metadata: BehaviorEventMetadata = {
    hourOfDay: date.getHours(),
    dayOfWeek: date.getDay(),
  };

  if (lastEventTimestamp !== undefined) {
    const diffMs = timestamp - lastEventTimestamp;
    metadata.minutesSinceLast = Math.round(diffMs / (1000 * 60));
  }

  return metadata;
}

/**
 * Get the timestamp of the most recent event (for computing minutesSinceLast)
 */
async function getLastEventTimestamp(): Promise<number | undefined> {
  try {
    const recentEvents = await getAllFromStore<BehaviorEvent>(
      "createdAt",
      "prev",
      1
    );
    return recentEvents[0]?.createdAt;
  } catch {
    return undefined;
  }
}

// =============================================================================
// CRUD OPERATIONS
// =============================================================================

/**
 * Add a new behavioral event to the store.
 * Automatically computes metadata including minutesSinceLast.
 *
 * @param input - Event data without auto-computed fields
 */
export async function addEvent(input: BehaviorEventInput): Promise<void> {
  if (!isIndexedDBAvailable()) {
    console.warn("[NeuroArc] IndexedDB unavailable - event not stored");
    return;
  }

  try {
    const timestamp = Date.now();
    const lastTimestamp = await getLastEventTimestamp();

    const event: BehaviorEvent = {
      ...input,
      createdAt: timestamp,
      metadata: computeMetadata(timestamp, lastTimestamp),
    };

    await withEventsStore("readwrite", (store) => store.add(event));
  } catch (error) {
    console.error("[NeuroArc] Failed to add event:", error);
    // Fail silently - don't crash the app
  }
}

/**
 * Get all behavioral events from the store.
 * Returns events sorted by createdAt descending (newest first).
 *
 * @returns Array of all events, or empty array if unavailable
 */
export async function getAllEvents(): Promise<BehaviorEvent[]> {
  if (!isIndexedDBAvailable()) {
    console.warn("[NeuroArc] IndexedDB unavailable - returning empty array");
    return [];
  }

  try {
    return await getAllFromStore<BehaviorEvent>("createdAt", "prev");
  } catch (error) {
    console.error("[NeuroArc] Failed to get all events:", error);
    return [];
  }
}

/**
 * Get the most recent behavioral events from the store.
 *
 * @param limit - Maximum number of events to return (default: 10)
 * @returns Array of recent events, or empty array if unavailable
 */
export async function getRecentEvents(limit = 10): Promise<BehaviorEvent[]> {
  if (!isIndexedDBAvailable()) {
    console.warn("[NeuroArc] IndexedDB unavailable - returning empty array");
    return [];
  }

  try {
    return await getAllFromStore<BehaviorEvent>("createdAt", "prev", limit);
  } catch (error) {
    console.error("[NeuroArc] Failed to get recent events:", error);
    return [];
  }
}

/**
 * Update an existing behavioral event.
 * The event is overwritten by id - the entire event object is replaced.
 *
 * Note: Metadata is NOT recomputed on update. If you need to change
 * the timestamp, you should delete and re-add the event.
 *
 * @param event - Complete event object with updated data
 */
export async function updateEvent(event: BehaviorEvent): Promise<void> {
  if (!isIndexedDBAvailable()) {
    console.warn("[NeuroArc] IndexedDB unavailable - event not updated");
    return;
  }

  try {
    await withEventsStore("readwrite", (store) => store.put(event));
  } catch (error) {
    console.error("[NeuroArc] Failed to update event:", error);
    // Fail silently - don't crash the app
  }
}

/**
 * Delete a behavioral event permanently.
 * This action cannot be undone.
 *
 * @param eventId - ID of the event to delete
 */
export async function deleteEvent(eventId: string): Promise<void> {
  if (!isIndexedDBAvailable()) {
    console.warn("[NeuroArc] IndexedDB unavailable - event not deleted");
    return;
  }

  try {
    await withEventsStore("readwrite", (store) => store.delete(eventId));
  } catch (error) {
    console.error("[NeuroArc] Failed to delete event:", error);
    // Fail silently - don't crash the app
  }
}

/**
 * Get a single event by ID.
 *
 * @param eventId - ID of the event to retrieve
 * @returns The event if found, undefined otherwise
 */
export async function getEventById(
  eventId: string
): Promise<BehaviorEvent | undefined> {
  if (!isIndexedDBAvailable()) {
    console.warn("[NeuroArc] IndexedDB unavailable - returning undefined");
    return undefined;
  }

  try {
    return await withEventsStore<BehaviorEvent | undefined>(
      "readonly",
      (store) => store.get(eventId)
    );
  } catch (error) {
    console.error("[NeuroArc] Failed to get event:", error);
    return undefined;
  }
}
