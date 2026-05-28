import sql from "@/app/api/utils/sql";
import { requireAdmin } from "@/app/api/utils/auth-helpers";

export async function GET() {
  const result = await requireAdmin();
  if (result.error) return result.error;
  const rows = await sql`
    SELECT w.*, up.display_name as user_name
    FROM withdrawal_requests w
    LEFT JOIN user_profiles up ON up.user_id = w.user_id
    ORDER BY w.created_at DESC LIMIT 200
  `;
  return Response.json({ withdrawals: rows });
}
