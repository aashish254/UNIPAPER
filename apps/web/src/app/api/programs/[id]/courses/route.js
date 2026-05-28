import sql from "@/app/api/utils/sql";

export async function GET(_request, { params }) {
  const programId = parseInt(params.id, 10);
  if (!programId)
    return Response.json({ error: "Invalid id" }, { status: 400 });

  const rows = await sql`
    SELECT c.*,
      (SELECT COUNT(*)::int FROM papers pa WHERE pa.course_id = c.id AND pa.status = 'approved') as paper_count
    FROM courses c
    WHERE c.program_id = ${programId} AND c.status = 'approved'
    ORDER BY c.semester_number ASC, c.code ASC
  `;
  return Response.json({ courses: rows });
}
