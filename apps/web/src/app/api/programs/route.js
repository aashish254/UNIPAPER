import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";

export async function POST(request) {
  const result = await requireAuth();
  if (result.error) return result.error;

  const body = await request.json();
  const { universityId, name, degreeType, durationYears } = body;
  if (!universityId || !name || !name.trim()) {
    return Response.json(
      { error: "University and name are required" },
      { status: 400 },
    );
  }

  const [existing] = await sql`
    SELECT id FROM programs WHERE university_id = ${universityId} AND LOWER(name) = LOWER(${name.trim()}) LIMIT 1
  `;
  if (existing) {
    return Response.json(
      { error: "Program already exists", existing },
      { status: 409 },
    );
  }

  const [row] = await sql`
    INSERT INTO programs (university_id, name, degree_type, duration_years, created_by_user_id, status)
    VALUES (${universityId}, ${name.trim()}, ${degreeType || null}, ${durationYears || 4}, ${result.userId}, 'pending')
    RETURNING *
  `;
  return Response.json({ program: row });
}
