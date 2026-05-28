import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";

/**
 * Returns papers pending review from the same university as the current user.
 * Excludes the user's own uploads and any they've already voted on.
 */
export async function GET() {
  const result = await requireAuth();
  if (result.error) return result.error;
  const { userId, profile } = result;

  if (!profile.university_id) {
    return Response.json({ papers: [], message: "Set your university first" });
  }

  const rows = await sql`
    SELECT p.id, p.year, p.semester, p.title, p.notes, p.created_at, p.uploader_user_id,
      p.approval_votes_count, p.rejection_votes_count, p.file_url, p.mime_type,
      c.code as course_code, c.name as course_name,
      et.name as exam_type_name,
      up.display_name as uploader_name
    FROM papers p
    JOIN courses c ON c.id = p.course_id
    JOIN programs pr ON pr.id = c.program_id
    LEFT JOIN exam_types et ON et.id = p.exam_type_id
    LEFT JOIN user_profiles up ON up.user_id = p.uploader_user_id
    WHERE p.status = 'pending_review'
      AND pr.university_id = ${profile.university_id}
      AND p.uploader_user_id != ${userId}
      AND NOT EXISTS (SELECT 1 FROM paper_votes pv WHERE pv.paper_id = p.id AND pv.voter_user_id = ${userId})
    ORDER BY p.created_at ASC
    LIMIT 30
  `;
  return Response.json({ papers: rows });
}
