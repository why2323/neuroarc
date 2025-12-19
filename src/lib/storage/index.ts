/**
 * Storage Module - NeuroArc Event Memory Layer
 *
 * This module provides offline-first event storage using IndexedDB.
 * Import from this file for all storage-related functionality.
 *
 * Usage:
 *   import { addEvent, getAllEvents, BehaviorEvent } from '@/lib/storage';
 */

// Re-export event store functions and types
export {
  addEvent,
  getAllEvents,
  getRecentEvents,
  updateEvent,
  deleteEvent,
  getEventById,
  type BehaviorEvent,
  type BehaviorEventInput,
  type BehaviorEventMetadata,
} from "./eventStore";

// Re-export utility for checking IndexedDB availability
export { isIndexedDBAvailable } from "./indexedDb";
