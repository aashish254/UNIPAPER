import sql from "@/app/api/utils/sql";
import { requireAuth, optionalAuth } from "@/app/api/utils/auth-helpers";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") || "";
  const status = searchParams.get("status") || "approved";

  const rows = await sql`
    SELECT u.*,
      (SELECT COUNT(*)::int FROM programs p WHERE p.university_id = u.id AND p.status = 'approved') as program_count,
      (SELECT COUNT(*)::int FROM papers pa
        JOIN courses c ON c.id = pa.course_id
        JOIN programs pr ON pr.id = c.program_id
        WHERE pr.university_id = u.id AND pa.status = 'approved') as paper_count
    FROM universities u
    WHERE u.status = ${status}
      AND (${search} = '' OR LOWER(u.name) LIKE LOWER(${"%" + search + "%"})
           OR LOWER(COALESCE(u.city, '')) LIKE LOWER(${"%" + search + "%"}))
    ORDER BY u.name ASC
    LIMIT 200
  `;
  return Response.json({ universities: rows });
}

export async function POST(request) {
  const result = await requireAuth();
  if (result.error) return result.error;

  const body = await request.json();
  const { name, country, city } = body;
  if (!name || !name.trim()) {
    return Response.json({ error: "Name is required" }, { status: 400 });
  }

  // Check duplicate (case-insensitive)
  const [existing] = await sql`
    SELECT id, status FROM universities WHERE LOWER(name) = LOWER(${name.trim()}) LIMIT 1
  `;
  if (existing) {
    return Response.json(
      { error: "A university with this name already exists", existing },
      { status: 409 },
    );
  }

  const [row] = await sql`
    INSERT INTO universities (name, country, city, created_by_user_id, status)
    VALUES (${name.trim()}, ${country || null}, ${city || null}, ${result.userId}, 'pending')
    RETURNING *
  `;
  return Response.json({ university: row });
}
