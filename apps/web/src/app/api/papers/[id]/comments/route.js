import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";

export async function GET(_request, { params }) {
  const paperId = parseInt(params.id, 10);
  if (!paperId) return Response.json({ error: "Invalid id" }, { status: 400 });
  const rows = await sql`
    SELECT c.*, up.display_name as author_name
    FROM comments c
    LEFT JOIN user_profiles up ON up.user_id = c.user_id
    WHERE c.paper_id = ${paperId} AND c.deleted_at IS NULL
    ORDER BY c.created_at ASC
  `;
  return Response.json({ comments: rows });
}

export async function POST(request, { params }) {
  const result = await requireAuth();
  if (result.error) return result.error;
  const paperId = parseInt(params.id, 10);
  if (!paperId) return Response.json({ error: "Invalid id" }, { status: 400 });

  const body = await request.json();
  const { bodyText, parentCommentId } = body;
  if (!bodyText || !bodyText.trim()) {
    return Response.json({ error: "Comment required" }, { status: 400 });
  }
  const [row] = await sql`
    INSERT INTO comments (paper_id, user_id, parent_comment_id, body)
    VALUES (${paperId}, ${result.userId}, ${parentCommentId || null}, ${bodyText.trim()})
    RETURNING *
  `;
  // Notify uploader
  const [paper] =
    await sql`SELECT uploader_user_id FROM papers WHERE id = ${paperId}`;
  if (paper && paper.uploader_user_id !== result.userId) {
    await sql`
      INSERT INTO notifications (user_id, type, payload)
      VALUES (${paper.uploader_user_id}, 'new_comment', ${JSON.stringify({ paperId, commentId: row.id })}::jsonb)
    `;
  }
  return Response.json({ comment: row });
}
