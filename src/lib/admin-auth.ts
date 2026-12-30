import { getServiceSupabase, getSupabaseUserFromToken } from "./supabase-server";

export interface VerifiedUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  displayName?: string;
}

export const DEFAULT_ADMIN_EMAILS = ["saritak9764@gmail.com", "darshkumar210@gmail.com"];

export function getAdminEmailList(): string[] {
  const raw = process.env.ADMIN_EMAILS || DEFAULT_ADMIN_EMAILS.join(",");
  return raw
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

/** Verifies a Supabase access token (Bearer) and returns the signed-in user. */
export async function verifyBearerToken(request: Request): Promise<VerifiedUser | null> {
  const authHeader = request.headers.get("authorization") || "";
  if (!authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  if (!token || token.length > 4096) return null;

  try {
    const user = await getSupabaseUserFromToken(token);
    if (!user?.id || !user.email) return null;
    return {
      uid: user.id,
      email: user.email.toLowerCase(),
      emailVerified: Boolean(user.email_confirmed_at || user.confirmed_at),
      displayName: (user.user_metadata?.display_name || user.user_metadata?.full_name) as string | undefined,
    };
  } catch {
    return null;
  }
}

export async function isAdminUser(user: VerifiedUser | null): Promise<boolean> {
  if (!user) return false;
  if (!user.emailVerified) return false;
  if (getAdminEmailList().includes(user.email.toLowerCase())) return true;

  // Also honour role = 'admin' set directly in Supabase profiles.
  const service = getServiceSupabase();
  if (!service) return false;
  try {
    const { data } = await service.from("profiles").select("role").eq("id", user.uid).maybeSingle();
    return data?.role === "admin";
  } catch {
    return false;
  }
}

export async function requireAdmin(request: Request): Promise<VerifiedUser | null> {
  const user = await verifyBearerToken(request);
  return (await isAdminUser(user)) ? user : null;
}
