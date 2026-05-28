import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";

export async function POST(request, { params }) {
  const result = await requireAuth();
  if (result.error) return result.error;
  const paperId = parseInt(params.id, 10);
  if (!paperId) return Response.json({ error: "Invalid id" }, { status: 400 });

  const body = await request.json();
  const { reason, details } = body;
  if (!reason)
    return Response.json({ error: "Reason required" }, { status: 400 });

  const [row] = await sql`
    INSERT INTO paper_reports (paper_id, reporter_user_id, reason, details, status)
    VALUES (${paperId}, ${result.userId}, ${reason}, ${details || null}, 'open')
    RETURNING *
  `;
  return Response.json({ report: row });
}
