export type StoredGopalMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export const GOPAL_HISTORY_STORAGE_KEY = "iyf_ask_gopal_history_v1";
export const GOPAL_MEMORY_LIMIT = 5;
const MAX_STORED_CHARS = 2000;

/**
 * Keeps only the most recent `GOPAL_MEMORY_LIMIT` messages so browser storage
 * and model context stay bounded to the last 5 messages.
 */
export function trimGopalHistory<T>(messages: readonly T[]): T[] {
  if (messages.length <= GOPAL_MEMORY_LIMIT) return [...messages];
  return messages.slice(-GOPAL_MEMORY_LIMIT);
}

/**
 * Reads and validates cached Ask Gopal messages from browser localStorage.
 * Treats stored data as untrusted input — invalid or corrupted entries are dropped.
 */
export function readGopalHistory(
  storage?: Pick<Storage, "getItem">,
): StoredGopalMessage[] {
  const store =
    storage ?? (typeof window !== "undefined" ? window.localStorage : null);
  if (!store) return [];

  let raw: string | null = null;
  try {
    raw = store.getItem(GOPAL_HISTORY_STORAGE_KEY);
  } catch {
    // Storage access can throw in restricted/private browser frames; treat as empty.
    return [];
  }
  if (!raw) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];

  const valid: StoredGopalMessage[] = [];
  for (let i = 0; i < parsed.length; i += 1) {
    const item = parsed[i];
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const role = record.role;
    const content = record.content;
    if (role !== "user" && role !== "assistant") continue;
    if (typeof content !== "string") continue;

    const trimmed = content.trim().slice(0, MAX_STORED_CHARS);
    if (!trimmed) continue;

    const id =
      typeof record.id === "string" && record.id.trim().length > 0
        ? record.id.trim()
        : `restored-${i}`;

    valid.push({ id, role, content: trimmed });
  }

  return trimGopalHistory(valid);
}

/** Persists the last 5 Ask Gopal messages to browser localStorage safely. */
export function writeGopalHistory(
  messages: readonly StoredGopalMessage[],
  storage?: Pick<Storage, "setItem">,
): void {
  const store =
    storage ?? (typeof window !== "undefined" ? window.localStorage : null);
  if (!store) return;

  const bounded = trimGopalHistory(messages);
  try {
    store.setItem(GOPAL_HISTORY_STORAGE_KEY, JSON.stringify(bounded));
  } catch {
    // Ignore storage quota / private-mode write errors without breaking chat UX.
  }
}

/** Clears saved Ask Gopal history from browser localStorage. */
export function clearGopalHistory(
  storage?: Pick<Storage, "removeItem">,
): void {
  const store =
    storage ?? (typeof window !== "undefined" ? window.localStorage : null);
  if (!store) return;

  try {
    store.removeItem(GOPAL_HISTORY_STORAGE_KEY);
  } catch {
    // Ignore restricted-storage errors when clearing.
  }
}
