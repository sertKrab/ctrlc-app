type StorageType = 'local' | 'session';

// Apps served under a base path (/genapp/<slug>/) share one origin with other apps on the
// same gateway domain, so their keys carry the base path. At "/" keys are unchanged.
const NAMESPACE = import.meta.env.BASE_URL && import.meta.env.BASE_URL !== '/' ? import.meta.env.BASE_URL : '';

function nsKey(key: string): string {
  return NAMESPACE + key;
}

function resolveStorage(type: StorageType): Storage {
  return type === 'session' ? sessionStorage : localStorage;
}

export function getItem<T>(key: string, type: StorageType = 'local'): T | null {
  try {
    const raw = resolveStorage(type).getItem(nsKey(key));
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function setItem<T>(key: string, value: T, type: StorageType = 'local'): void {
  try {
    resolveStorage(type).setItem(nsKey(key), JSON.stringify(value));
  } catch {
    // Storage may be unavailable (e.g. private browsing quota)
  }
}

export function removeItem(key: string, type: StorageType = 'local'): void {
  try {
    resolveStorage(type).removeItem(nsKey(key));
  } catch {
    // Ignore
  }
}

export function clearStorage(type: StorageType = 'local'): void {
  try {
    const storage = resolveStorage(type);
    if (!NAMESPACE) {
      storage.clear();
      return;
    }
    // Only this app's keys: other apps on the same origin keep theirs.
    Object.keys(storage).filter((k) => k.startsWith(NAMESPACE)).forEach((k) => storage.removeItem(k));
  } catch {
    // Ignore
  }
}
