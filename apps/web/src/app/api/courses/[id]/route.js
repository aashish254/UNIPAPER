import sql from "@/app/api/utils/sql";

export async function GET(_request, { params }) {
  const id = parseInt(params.id, 10);
  if (!id) return Response.json({ error: "Invalid id" }, { status: 400 });
  const [row] = await sql`
    SELECT c.*,
      p.name as program_name, p.id as program_id, p.university_id,
      u.name as university_name
    FROM courses c
    LEFT JOIN programs p ON p.id = c.program_id
    LEFT JOIN universities u ON u.id = p.university_id
    WHERE c.id = ${id}
  `;
  if (!row) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ course: row });
}
