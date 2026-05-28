import sql from "@/app/api/utils/sql";

export async function GET(_request, { params }) {
  const universityId = parseInt(params.id, 10);
  if (!universityId)
    return Response.json({ error: "Invalid id" }, { status: 400 });

  const rows = await sql`
    SELECT p.*,
      (SELECT COUNT(*)::int FROM courses c WHERE c.program_id = p.id AND c.status = 'approved') as course_count,
      (SELECT COUNT(*)::int FROM papers pa
        JOIN courses c ON c.id = pa.course_id
        WHERE c.program_id = p.id AND pa.status = 'approved') as paper_count
    FROM programs p
    WHERE p.university_id = ${universityId} AND p.status = 'approved'
    ORDER BY p.name ASC
  `;
  return Response.json({ programs: rows });
}
