import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";

export async function POST(request) {
  const result = await requireAuth();
  if (result.error) return result.error;
  const body = await request.json().catch(() => ({}));
  const { id } = body;
  if (id) {
    await sql`UPDATE notifications SET read_status = true WHERE id = ${id} AND user_id = ${result.userId}`;
  } else {
    await sql`UPDATE notifications SET read_status = true WHERE user_id = ${result.userId}`;
  }
  return Response.json({ ok: true });
}
