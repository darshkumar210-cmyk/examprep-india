/**
 * Browser-only account helpers. Accounts and the active session are stored in
 * this browser's local storage. They are not sent to or stored on a server.
 * An account needs only a name. There is no email or password.
 */

export const ACCOUNTS_KEY = "ep-accounts-v2";
export const SESSION_KEY = "ep-session-v1";
export const ACCOUNT_EVENT = "ep-account-changed";

export interface Account {
  name: string;
  createdAt: string;
}

interface StoredAccount extends Account {}

function normalizeName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

function nameKey(name: string): string {
  return normalizeName(name).toLowerCase();
}

function readAccounts(): Record<string, StoredAccount> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as Record<string, StoredAccount>;
  } catch {
    return {};
  }
}

function writeAccounts(accounts: Record<string, StoredAccount>): void {
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Storage can be full or blocked. The form shows an error through the caller if needed.
  }
}

function writeSession(account: Account | null): void {
  try {
    if (!account) {
      window.localStorage.removeItem(SESSION_KEY);
    } else {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(account));
    }
  } catch {
    // Ignore storage errors.
  }
}

function notify(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(ACCOUNT_EVENT));
  }
}

export function getSession(): Account | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && typeof (parsed as Account).name === "string") {
      const account = parsed as Account;
      const name = normalizeName(account.name);
      if (name.length >= 2) {
        return { name, createdAt: account.createdAt ?? "" };
      }
    }
    return null;
  } catch {
    return null;
  }
}

export type AuthResult = { ok: true; account: Account } | { ok: false; error: string };

/**
 * Create an account with only a name, or open the existing account with that
 * name on this device. Then start the session.
 */
export function enterAccount(rawName: string): AuthResult {
  const name = normalizeName(rawName);
  if (name.length < 2 || name.length > 60) {
    return { ok: false, error: "Enter your name (2 to 60 characters)." };
  }
  const key = nameKey(name);
  const accounts = readAccounts();
  let stored = accounts[key];
  if (!stored) {
    stored = { name, createdAt: new Date().toISOString() };
    accounts[key] = stored;
    writeAccounts(accounts);
  }
  const account: Account = { name: stored.name, createdAt: stored.createdAt };
  writeSession(account);
  notify();
  return { ok: true, account };
}

export function signOut(): void {
  writeSession(null);
  notify();
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "A";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
