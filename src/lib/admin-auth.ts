import firebaseConfig from "../../firebase-applet-config.json";

export interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  displayName?: string;
}

export const DEFAULT_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "saritak9764@gmail.com").toLowerCase();

/**
 * Verifies a Firebase ID token against Google Identity Toolkit REST endpoint.
 * Works with zero IAM permissions or service account keys.
 */
export async function verifyBearerToken(request: Request): Promise<VerifiedFirebaseUser | null> {
  const authHeader = request.headers.get("authorization") || "";
  if (!authHeader.startsWith("Bearer ")) return null;
  const idToken = authHeader.slice(7).trim();
  if (!idToken || idToken.length > 4096) return null;

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
        cache: "no-store",
      },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      users?: Array<{
        localId?: string;
        email?: string;
        emailVerified?: boolean;
        displayName?: string;
      }>;
    };
    const user = data.users?.[0];
    if (!user?.localId || !user?.email) return null;
    return {
      uid: user.localId,
      email: user.email.toLowerCase(),
      emailVerified: Boolean(user.emailVerified),
      displayName: user.displayName,
    };
  } catch {
    return null;
  }
}

export function isAdminUser(user: VerifiedFirebaseUser | null): boolean {
  if (!user || !user.emailVerified) return false;
  return user.email.toLowerCase() === DEFAULT_ADMIN_EMAIL;
}

export async function requireAdmin(request: Request): Promise<VerifiedFirebaseUser | null> {
  const user = await verifyBearerToken(request);
  return isAdminUser(user) ? user : null;
}
