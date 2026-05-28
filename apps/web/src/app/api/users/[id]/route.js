import sql from "@/app/api/utils/sql";

export async function GET(_request, { params }) {
  const id = params.id;
  const [profile] =
    await sql`SELECT user_id, display_name, reputation_score, badge_level, created_at FROM user_profiles WHERE user_id = ${id}`;
  if (!profile) return Response.json({ error: "Not found" }, { status: 404 });
  const papers = await sql`
    SELECT p.id, p.title, p.year, p.semester, p.view_count, p.status,
      c.code as course_code, c.name as course_name, et.name as exam_type_name
    FROM papers p
    LEFT JOIN courses c ON c.id = p.course_id
    LEFT JOIN exam_types et ON et.id = p.exam_type_id
    WHERE p.uploader_user_id = ${id} AND p.status = 'approved'
    ORDER BY p.created_at DESC LIMIT 50
  `;
  const [{ count: approved }] =
    await sql`SELECT COUNT(*)::int as count FROM papers WHERE uploader_user_id = ${id} AND status = 'approved'`;
  return Response.json({ profile, papers, approvedCount: approved });
}
