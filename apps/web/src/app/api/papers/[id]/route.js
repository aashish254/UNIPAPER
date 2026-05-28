import sql from "@/app/api/utils/sql";
import { optionalAuth } from "@/app/api/utils/auth-helpers";

export async function GET(_request, { params }) {
  const id = parseInt(params.id, 10);
  if (!id) return Response.json({ error: "Invalid id" }, { status: 400 });

  const { userId } = await optionalAuth();

  const [paper] = await sql`
    SELECT p.id, p.course_id, p.exam_type_id, p.year, p.semester, p.title, p.notes,
           p.uploader_user_id, p.status, p.view_count, p.approval_votes_count, p.rejection_votes_count,
           p.created_at, p.approved_at, p.page_count, p.mime_type,
           c.code as course_code, c.name as course_name, c.program_id,
           pr.name as program_name, pr.university_id,
           u.name as university_name,
           et.name as exam_type_name,
           up.display_name as uploader_name, up.reputation_score as uploader_reputation
    FROM papers p
    LEFT JOIN courses c ON c.id = p.course_id
    LEFT JOIN programs pr ON pr.id = c.program_id
    LEFT JOIN universities u ON u.id = pr.university_id
    LEFT JOIN exam_types et ON et.id = p.exam_type_id
    LEFT JOIN user_profiles up ON up.user_id = p.uploader_user_id
    WHERE p.id = ${id}
  `;
  if (!paper) return Response.json({ error: "Not found" }, { status: 404 });

  let bookmarked = false;
  let userVote = null;
  if (userId) {
    const [bm] =
      await sql`SELECT id FROM bookmarks WHERE user_id = ${userId} AND paper_id = ${id}`;
    bookmarked = !!bm;
    const [vote] =
      await sql`SELECT vote FROM paper_votes WHERE voter_user_id = ${userId} AND paper_id = ${id}`;
    userVote = vote?.vote || null;
  }

  return Response.json({ paper, bookmarked, userVote });
}
