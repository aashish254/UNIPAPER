/**
 * Bootstrap admin route — any authenticated user calling this becomes an admin.
 * IMPORTANT: Delete this route and the /admin/grant API call from the admin page
 * once your first admin account is created, to prevent other users from promoting themselves.
 */
import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";

export async function POST() {
  const result = await requireAuth();
  if (result.error) return result.error;
  const { userId } = result;

  await sql`INSERT INTO admin_users (user_id) VALUES (${userId}) ON CONFLICT (user_id) DO NOTHING`;
  return Response.json({ ok: true, userId });
}
