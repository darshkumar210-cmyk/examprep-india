/**
 * Browser-only account helpers. Accounts and the active session are stored in
 * this browser's local storage. They are not sent to or stored on a server.
 */

import { isValidEmail, normalizeEmail } from "./validation";

export const ACCOUNTS_KEY = "ep-accounts-v1";
export const SESSION_KEY = "ep-session-v1";
export const ACCOUNT_EVENT = "ep-account-changed";

export interface Account {
  name: string;
  email: string;
  createdAt: string;
}

interface StoredAccount extends Account {
  passwordHash: string;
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

async function hashPassword(email: string, password: string): Promise<string> {
  const input = `${email}:${password}`;
  if (typeof crypto !== "undefined" && crypto.subtle) {
    try {
      const buffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
      return Array.from(new Uint8Array(buffer))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
    } catch {
      // Fall through to the simple hash below.
    }
  }
  let hash = 5381;
  for (let index = 0; index < input.length; index += 1) {
    hash = ((hash << 5) + hash + input.charCodeAt(index)) >>> 0;
  }
  return `local-${hash.toString(16)}`;
}

export function getSession(): Account | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof (parsed as Account).name === "string" &&
      typeof (parsed as Account).email === "string"
    ) {
      const account = parsed as Account;
      return { name: account.name, email: account.email, createdAt: account.createdAt ?? "" };
    }
    return null;
  } catch {
    return null;
  }
}

export type AuthResult = { ok: true; account: Account } | { ok: false; error: string };

export async function signUp(rawName: string, rawEmail: string, password: string): Promise<AuthResult> {
  const name = rawName.trim().replace(/\s+/g, " ");
  const email = normalizeEmail(rawEmail);
  if (name.length < 2 || name.length > 60) {
    return { ok: false, error: "Enter your name (2 to 60 characters)." };
  }
  if (!isValidEmail(email)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  if (password.length < 6) {
    return { ok: false, error: "Use a password of at least 6 characters." };
  }
  const accounts = readAccounts();
  if (accounts[email]) {
    return { ok: false, error: "An account with this email already exists on this device. Sign in instead." };
  }
  const stored: StoredAccount = {
    name,
    email,
    passwordHash: await hashPassword(email, password),
    createdAt: new Date().toISOString(),
  };
  accounts[email] = stored;
  writeAccounts(accounts);
  const account: Account = { name: stored.name, email: stored.email, createdAt: stored.createdAt };
  writeSession(account);
  notify();
  return { ok: true, account };
}

export async function signIn(rawEmail: string, password: string): Promise<AuthResult> {
  const email = normalizeEmail(rawEmail);
  if (!isValidEmail(email)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  const accounts = readAccounts();
  const stored = accounts[email];
  if (!stored) {
    return { ok: false, error: "No account found for this email on this device. Create an account first." };
  }
  const passwordHash = await hashPassword(email, password);
  if (passwordHash !== stored.passwordHash) {
    return { ok: false, error: "That password is not correct." };
  }
  const account: Account = { name: stored.name, email: stored.email, createdAt: stored.createdAt };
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
