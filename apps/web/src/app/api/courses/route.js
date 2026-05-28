import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";

export async function POST(request) {
  const result = await requireAuth();
  if (result.error) return result.error;

  const body = await request.json();
  const { programId, code, name, semesterNumber, credits } = body;
  if (!programId || !code || !name || !semesterNumber) {
    return Response.json(
      { error: "Program, code, name, and semester are required" },
      { status: 400 },
    );
  }

  const [existing] = await sql`
    SELECT id FROM courses
    WHERE program_id = ${programId} AND LOWER(code) = LOWER(${code.trim()})
    LIMIT 1
  `;
  if (existing) {
    return Response.json(
      { error: "Course code already exists in this program", existing },
      { status: 409 },
    );
  }

  const [row] = await sql`
    INSERT INTO courses (program_id, code, name, semester_number, credits, created_by_user_id, status)
    VALUES (${programId}, ${code.trim()}, ${name.trim()}, ${semesterNumber}, ${credits || null}, ${result.userId}, 'pending')
    RETURNING *
  `;
  return Response.json({ course: row });
}
