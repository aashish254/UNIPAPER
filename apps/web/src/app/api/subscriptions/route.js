import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";

export async function GET() {
  const result = await requireAuth();
  if (result.error) return result.error;
  const rows = await sql`
    SELECT s.*, c.code as course_code, c.name as course_name, c.semester_number
    FROM course_subscriptions s
    JOIN courses c ON c.id = s.course_id
    WHERE s.user_id = ${result.userId}
    ORDER BY c.semester_number ASC, c.code ASC
  `;
  return Response.json({ subscriptions: rows });
}

export async function POST(request) {
  const result = await requireAuth();
  if (result.error) return result.error;
  const { courseId } = await request.json();
  if (!courseId)
    return Response.json({ error: "courseId required" }, { status: 400 });
  await sql`
    INSERT INTO course_subscriptions (user_id, course_id) VALUES (${result.userId}, ${courseId})
    ON CONFLICT (user_id, course_id) DO NOTHING
  `;
  return Response.json({ ok: true });
}

export async function DELETE(request) {
  const result = await requireAuth();
  if (result.error) return result.error;
  const { searchParams } = new URL(request.url);
  const courseId = parseInt(searchParams.get("courseId") || "0", 10);
  if (!courseId)
    return Response.json({ error: "courseId required" }, { status: 400 });
  await sql`DELETE FROM course_subscriptions WHERE user_id = ${result.userId} AND course_id = ${courseId}`;
  return Response.json({ ok: true });
}
