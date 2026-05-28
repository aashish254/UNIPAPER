import sql from "@/app/api/utils/sql";
import { requireAdmin } from "@/app/api/utils/auth-helpers";

export async function POST(request) {
  const result = await requireAdmin();
  if (result.error) return result.error;
  const { entity, id } = await request.json();
  if (!entity || !id)
    return Response.json({ error: "entity and id required" }, { status: 400 });

  if (entity === "university") {
    await sql`DELETE FROM universities WHERE id = ${id} AND status = 'pending'`;
  } else if (entity === "program") {
    await sql`DELETE FROM programs WHERE id = ${id} AND status = 'pending'`;
  } else if (entity === "course") {
    await sql`DELETE FROM courses WHERE id = ${id} AND status = 'pending'`;
  } else if (entity === "paper") {
    const [paper] =
      await sql`SELECT uploader_user_id FROM papers WHERE id = ${id}`;
    if (paper) {
      await sql`UPDATE papers SET status = 'rejected' WHERE id = ${id}`;
      await sql`INSERT INTO notifications (user_id, type, payload) VALUES (${paper.uploader_user_id}, 'paper_rejected', ${JSON.stringify({ paperId: id })}::jsonb)`;
    }
  } else if (entity === "report") {
    await sql`UPDATE paper_reports SET status = 'dismissed' WHERE id = ${id}`;
  } else {
    return Response.json({ error: "Unknown entity" }, { status: 400 });
  }
  return Response.json({ ok: true });
}
