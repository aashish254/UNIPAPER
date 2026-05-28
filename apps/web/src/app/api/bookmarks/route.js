import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";

export async function GET() {
  const result = await requireAuth();
  if (result.error) return result.error;
  const rows = await sql`
    SELECT b.*, p.title, p.year, p.semester, p.view_count,
           c.code as course_code, c.name as course_name,
           et.name as exam_type_name
    FROM bookmarks b
    JOIN papers p ON p.id = b.paper_id
    LEFT JOIN courses c ON c.id = p.course_id
    LEFT JOIN exam_types et ON et.id = p.exam_type_id
    WHERE b.user_id = ${result.userId}
    ORDER BY b.created_at DESC
  `;
  return Response.json({ bookmarks: rows });
}

export async function POST(request) {
  const result = await requireAuth();
  if (result.error) return result.error;
  const body = await request.json();
  const { paperId } = body;
  if (!paperId)
    return Response.json({ error: "paperId required" }, { status: 400 });
  try {
    const [row] = await sql`
      INSERT INTO bookmarks (user_id, paper_id) VALUES (${result.userId}, ${paperId})
      ON CONFLICT (user_id, paper_id) DO NOTHING
      RETURNING *
    `;
    return Response.json({ bookmark: row, ok: true });
  } catch (err) {
    return Response.json({ error: "Could not bookmark" }, { status: 500 });
  }
}

export async function DELETE(request) {
  const result = await requireAuth();
  if (result.error) return result.error;
  const { searchParams } = new URL(request.url);
  const paperId = parseInt(searchParams.get("paperId") || "0", 10);
  if (!paperId)
    return Response.json({ error: "paperId required" }, { status: 400 });
  await sql`DELETE FROM bookmarks WHERE user_id = ${result.userId} AND paper_id = ${paperId}`;
  return Response.json({ ok: true });
}
