import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";

export async function POST(request, { params }) {
  const result = await requireAuth();
  if (result.error) return result.error;
  const paperId = parseInt(params.id, 10);
  const body = await request.json().catch(() => ({}));
  const { platform = "web" } = body;

  await sql`
    INSERT INTO screenshot_events (user_id, paper_id, platform)
    VALUES (${result.userId}, ${paperId || null}, ${platform})
  `;
  return Response.json({ ok: true });
}
