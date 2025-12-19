/**
 * IndexedDB Utility for NeuroArc
 *
 * WHY INDEXEDDB:
 * - Offline-first: Works without network connectivity
 * - Large storage capacity: Can store significant amounts of behavioral data
 * - Structured data: Supports indexes for efficient querying
 * - Persistent: Data survives browser sessions and refreshes
 *
 * This layer provides the raw database access. Intelligence and pattern
 * detection will be implemented in separate modules that consume this data.
 *
 * TODO: Intelligence modules will plug in here:
 * - keyword analysis (future prompt)
 * - confidence scoring (future prompt)
 * - pattern detection (future prompt)
 */

const DB_NAME = "neuroarc-db";
const DB_VERSION = 1;
const EVENTS_STORE = "events";

/**
 * Check if IndexedDB is available in the current browser environment
 */
export function isIndexedDBAvailable(): boolean {
  try {
    return typeof window !== "undefined" && "indexedDB" in window && window.indexedDB !== null;
  } catch {
    return false;
  }
}

/**
 * Open the NeuroArc database connection
 * Handles version upgrades and object store creation
 *
 * @returns Promise resolving to IDBDatabase instance
 */
export function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDBAvailable()) {
      console.warn("[NeuroArc] IndexedDB is not available in this environment");
      reject(new Error("IndexedDB is not available"));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error("[NeuroArc] Failed to open database:", request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // Create events object store if it doesn't exist
      if (!db.objectStoreNames.contains(EVENTS_STORE)) {
        const store = db.createObjectStore(EVENTS_STORE, { keyPath: "id" });

        // Create indexes for efficient querying
        store.createIndex("createdAt", "createdAt", { unique: false });
        store.createIndex("eventType", "eventType", { unique: false });
        store.createIndex("valence", "valence", { unique: false });

        console.log("[NeuroArc] Created events object store with indexes");
      }
    };

    request.onblocked = () => {
      console.warn("[NeuroArc] Database upgrade blocked - close other tabs using this database");
    };
  });
}

/**
 * Execute a transaction on the events store
 *
 * @param mode - Transaction mode ('readonly' or 'readwrite')
 * @param callback - Function that receives the object store and performs operations
 * @returns Promise resolving to the callback result
 */
export async function withEventsStore<T>(
  mode: IDBTransactionMode,
  callback: (store: IDBObjectStore) => IDBRequest<T> | IDBRequest<T>[]
): Promise<T> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(EVENTS_STORE, mode);
    const store = transaction.objectStore(EVENTS_STORE);

    const result = callback(store);
    const request = Array.isArray(result) ? result[result.length - 1] : result;

    transaction.oncomplete = () => {
      db.close();
      resolve(request.result);
    };

    transaction.onerror = () => {
      db.close();
      console.error("[NeuroArc] Transaction failed:", transaction.error);
      reject(transaction.error);
    };

    transaction.onabort = () => {
      db.close();
      console.error("[NeuroArc] Transaction aborted:", transaction.error);
      reject(transaction.error);
    };
  });
}

/**
 * Get all records from the events store using a cursor
 * More memory-efficient for large datasets
 *
 * @param indexName - Optional index to use for ordering
 * @param direction - Cursor direction ('next' or 'prev')
 * @param limit - Optional limit on number of records
 * @returns Promise resolving to array of records
 */
export async function getAllFromStore<T>(
  indexName?: string,
  direction: IDBCursorDirection = "prev",
  limit?: number
): Promise<T[]> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(EVENTS_STORE, "readonly");
    const store = transaction.objectStore(EVENTS_STORE);
    const source = indexName ? store.index(indexName) : store;
    const results: T[] = [];

    const request = source.openCursor(null, direction);

    request.onsuccess = () => {
      const cursor = request.result;
      if (cursor && (limit === undefined || results.length < limit)) {
        results.push(cursor.value as T);
        cursor.continue();
      }
    };

    transaction.oncomplete = () => {
      db.close();
      resolve(results);
    };

    transaction.onerror = () => {
      db.close();
      console.error("[NeuroArc] Failed to get records:", transaction.error);
      reject(transaction.error);
    };
  });
}

export { DB_NAME, DB_VERSION, EVENTS_STORE };
