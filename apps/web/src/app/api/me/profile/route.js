import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";

export async function GET() {
  const result = await requireAuth();
  if (result.error) return result.error;
  const [{ count: unread }] =
    await sql`SELECT COUNT(*)::int as count FROM notifications WHERE user_id = ${result.userId} AND read_status = false`;
  const [premium] = await sql`
    SELECT expires_at FROM premium_passes WHERE user_id = ${result.userId} AND expires_at > NOW()
    ORDER BY expires_at DESC LIMIT 1
  `;
  const [admin] =
    await sql`SELECT user_id FROM admin_users WHERE user_id = ${result.userId}`;
  return Response.json({
    profile: result.profile,
    unreadNotifications: unread,
    premiumExpiresAt: premium?.expires_at || null,
    isAdmin: !!admin,
  });
}

export async function PATCH(request) {
  const result = await requireAuth();
  if (result.error) return result.error;
  const body = await request.json();
  const {
    displayName,
    universityId,
    programId,
    currentYear,
    currentSemester,
    language,
    notificationPrefs,
  } = body;

  await sql`
    UPDATE user_profiles SET
      display_name = COALESCE(${displayName}, display_name),
      university_id = COALESCE(${universityId}, university_id),
      program_id = COALESCE(${programId}, program_id),
      current_year = COALESCE(${currentYear}, current_year),
      current_semester = COALESCE(${currentSemester}, current_semester),
      language = COALESCE(${language}, language),
      notification_prefs = COALESCE(${notificationPrefs ? JSON.stringify(notificationPrefs) : null}::jsonb, notification_prefs)
    WHERE user_id = ${result.userId}
  `;
  return Response.json({ ok: true });
}
