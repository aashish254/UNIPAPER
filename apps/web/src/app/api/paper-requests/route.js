import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "open";
  const universityId = searchParams.get("universityId");

  const rows = universityId
    ? await sql`
        SELECT pr.*,
          c.code as course_code, c.name as course_name,
          et.name as exam_type_name,
          up.display_name as requester_name,
          prog.university_id
        FROM paper_requests pr
        LEFT JOIN courses c ON c.id = pr.course_id
        LEFT JOIN programs prog ON prog.id = c.program_id
        LEFT JOIN exam_types et ON et.id = pr.exam_type_id
        LEFT JOIN user_profiles up ON up.user_id = pr.requester_user_id
        WHERE pr.status = ${status} AND prog.university_id = ${parseInt(universityId, 10)}
        ORDER BY pr.bounty_credits DESC, pr.created_at DESC
        LIMIT 100
      `
    : await sql`
        SELECT pr.*,
          c.code as course_code, c.name as course_name,
          et.name as exam_type_name,
          up.display_name as requester_name
        FROM paper_requests pr
        LEFT JOIN courses c ON c.id = pr.course_id
        LEFT JOIN exam_types et ON et.id = pr.exam_type_id
        LEFT JOIN user_profiles up ON up.user_id = pr.requester_user_id
        WHERE pr.status = ${status}
        ORDER BY pr.bounty_credits DESC, pr.created_at DESC
        LIMIT 100
      `;
  return Response.json({ requests: rows });
}

export async function POST(request) {
  const result = await requireAuth();
  if (result.error) return result.error;
  const body = await request.json();
  const { courseId, examTypeId, year, semester, bountyCredits, details } = body;
  if (!courseId || !year) {
    return Response.json(
      { error: "Course and year are required" },
      { status: 400 },
    );
  }
  const bounty = parseInt(bountyCredits || 0, 10);
  if (bounty > result.profile.credits) {
    return Response.json(
      { error: "Insufficient credits for bounty" },
      { status: 400 },
    );
  }
  if (bounty > 0) {
    await sql`UPDATE user_profiles SET credits = credits - ${bounty} WHERE user_id = ${result.userId}`;
  }
  const [row] = await sql`
    INSERT INTO paper_requests (requester_user_id, course_id, exam_type_id, year, semester, bounty_credits, details, status)
    VALUES (${result.userId}, ${courseId}, ${examTypeId || null}, ${year}, ${semester || null}, ${bounty}, ${details || null}, 'open')
    RETURNING *
  `;
  return Response.json({ request: row });
}
