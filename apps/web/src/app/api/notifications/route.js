import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";

export async function GET() {
  const result = await requireAuth();
  if (result.error) return result.error;
  const rows = await sql`
    SELECT * FROM notifications WHERE user_id = ${result.userId} ORDER BY created_at DESC LIMIT 100
  `;
  const [{ count }] =
    await sql`SELECT COUNT(*)::int as count FROM notifications WHERE user_id = ${result.userId} AND read_status = false`;
  return Response.json({ notifications: rows, unreadCount: count });
}
