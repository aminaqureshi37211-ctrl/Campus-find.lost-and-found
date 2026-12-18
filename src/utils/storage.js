// LocalStorage keys are namespaced so CampusFind data never clashes with other apps.
export const STORAGE_KEYS = {
  USERS: 'campusfind_users',
  ITEMS: 'campusfind_items',
  CLAIMS: 'campusfind_claims',
  NOTIFICATIONS: 'campusfind_notifications',
  SESSION: 'campusfind_session',
};

export function readStorage(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

// Returns { ok: true } or { ok: false, error } so callers can show feedback
// when the browser storage is full (for example after many image uploads).
export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (error) {
    return { ok: false, error };
  }
}

// Loads an array from LocalStorage. If the key is missing or corrupt, the seed
// data is saved and returned instead, which keeps the demo working after refresh.
export function loadCollection(key, seedFactory) {
  const createSeed = () => (typeof seedFactory === 'function' ? seedFactory() : seedFactory);

  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      const seeded = createSeed();
      writeStorage(key, seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('Stored collection is not an array');
    }
    return parsed;
  } catch {
    const seeded = createSeed();
    writeStorage(key, seeded);
    return seeded;
  }
}

export function getSessionUserId() {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.SESSION) || window.sessionStorage.getItem(STORAGE_KEYS.SESSION);
  } catch {
    return null;
  }
}

export function saveSessionUserId(userId, remember) {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.SESSION);
    window.sessionStorage.removeItem(STORAGE_KEYS.SESSION);
    const storage = remember ? window.localStorage : window.sessionStorage;
    storage.setItem(STORAGE_KEYS.SESSION, userId);
    return true;
  } catch {
    return false;
  }
}

export function clearSession() {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.SESSION);
    window.sessionStorage.removeItem(STORAGE_KEYS.SESSION);
  } catch {
    // Nothing else to clear if storage is unavailable.
  }
}
