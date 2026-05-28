import { auth } from "@/auth";
import sql from "@/app/api/utils/sql";

/**
 * Get the current session and ensure a user_profiles row exists.
 * Returns { session, userId, profile } or throws a 401 response.
 */
export async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  const userId = String(session.user.id);

  // Ensure profile exists
  let [profile] =
    await sql`SELECT * FROM user_profiles WHERE user_id = ${userId}`;
  if (!profile) {
    const referralCode = generateReferralCode(userId);
    [profile] = await sql`
      INSERT INTO user_profiles (user_id, display_name, referral_code)
      VALUES (${userId}, ${session.user.name || session.user.email || "Student"}, ${referralCode})
      RETURNING *
    `;
  }

  return { session, userId, profile };
}

export async function optionalAuth() {
  const session = await auth();
  if (!session?.user?.id) return { session: null, userId: null, profile: null };
  const userId = String(session.user.id);
  let [profile] =
    await sql`SELECT * FROM user_profiles WHERE user_id = ${userId}`;
  if (!profile) {
    const referralCode = generateReferralCode(userId);
    [profile] = await sql`
      INSERT INTO user_profiles (user_id, display_name, referral_code)
      VALUES (${userId}, ${session.user.name || session.user.email || "Student"}, ${referralCode})
      RETURNING *
    `;
  }
  return { session, userId, profile };
}

export async function isAdmin(userId) {
  if (!userId) return false;
  const [row] =
    await sql`SELECT user_id FROM admin_users WHERE user_id = ${userId}`;
  return !!row;
}

export async function requireAdmin() {
  const result = await requireAuth();
  if (result.error) return result;
  const admin = await isAdmin(result.userId);
  if (!admin) {
    return { error: Response.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return result;
}

function generateReferralCode(userId) {
  const base = String(userId).replace(/[^a-zA-Z0-9]/g, "");
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `UP${base.slice(0, 4).toUpperCase()}${random}`;
}
