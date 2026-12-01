// Thin, failure-safe wrappers around localStorage JSON persistence.

/** Read and parse a JSON value. Returns `fallback` on missing key or corrupt data. */
export function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/** Serialize and write a value. Silently no-ops if storage is full/unavailable. */
export function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked — app keeps working in-memory */
  }
}
