import sql from "@/app/api/utils/sql";
import { requireAdmin } from "@/app/api/utils/auth-helpers";
import { REP_PAPER_APPROVED } from "@/app/api/utils/constants";

export async function POST(request) {
  const result = await requireAdmin();
  if (result.error) return result.error;
  const { entity, id } = await request.json();
  if (!entity || !id)
    return Response.json({ error: "entity and id required" }, { status: 400 });

  if (entity === "university") {
    await sql`UPDATE universities SET status = 'approved' WHERE id = ${id}`;
  } else if (entity === "program") {
    await sql`UPDATE programs SET status = 'approved' WHERE id = ${id}`;
  } else if (entity === "course") {
    await sql`UPDATE courses SET status = 'approved' WHERE id = ${id}`;
  } else if (entity === "paper") {
    const [paper] =
      await sql`SELECT uploader_user_id FROM papers WHERE id = ${id}`;
    if (paper) {
      await sql`UPDATE papers SET status = 'approved', approved_at = NOW() WHERE id = ${id}`;
      await sql`UPDATE user_profiles SET reputation_score = reputation_score + ${REP_PAPER_APPROVED} WHERE user_id = ${paper.uploader_user_id}`;
      await sql`INSERT INTO notifications (user_id, type, payload) VALUES (${paper.uploader_user_id}, 'paper_approved', ${JSON.stringify({ paperId: id })}::jsonb)`;
    }
  } else if (entity === "report") {
    await sql`UPDATE paper_reports SET status = 'resolved' WHERE id = ${id}`;
  } else {
    return Response.json({ error: "Unknown entity" }, { status: 400 });
  }
  return Response.json({ ok: true });
}
