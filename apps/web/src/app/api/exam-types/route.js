import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const universityId = searchParams.get("universityId");

  const rows = universityId
    ? await sql`
        SELECT * FROM exam_types
        WHERE university_id IS NULL OR university_id = ${parseInt(universityId, 10)}
        ORDER BY sort_order ASC, name ASC
      `
    : await sql`SELECT * FROM exam_types ORDER BY sort_order ASC, name ASC`;

  return Response.json({ examTypes: rows });
}

export async function POST(request) {
  const result = await requireAuth();
  if (result.error) return result.error;
  const body = await request.json();
  const { name, universityId, sortOrder } = body;
  if (!name || !name.trim()) {
    return Response.json({ error: "Name required" }, { status: 400 });
  }
  const [row] = await sql`
    INSERT INTO exam_types (name, university_id, sort_order)
    VALUES (${name.trim()}, ${universityId || null}, ${sortOrder || 100})
    RETURNING *
  `;
  return Response.json({ examType: row });
}
