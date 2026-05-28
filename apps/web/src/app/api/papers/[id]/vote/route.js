import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";
import {
  APPROVAL_VOTES_NEEDED,
  REJECTION_VOTES_NEEDED,
  REP_PAPER_APPROVED,
  REP_PAPER_REJECTED,
  REP_VOTE_CAST,
} from "@/app/api/utils/constants";

/**
 * POST /api/papers/[id]/vote
 * Body: { vote: 'approve' | 'reject', reason?: string }
 */
export async function POST(request, { params }) {
  const result = await requireAuth();
  if (result.error) return result.error;
  const { userId } = result;

  const paperId = parseInt(params.id, 10);
  if (!paperId) return Response.json({ error: "Invalid id" }, { status: 400 });

  const body = await request.json();
  const { vote, reason } = body;
  if (!["approve", "reject"].includes(vote)) {
    return Response.json({ error: "Invalid vote" }, { status: 400 });
  }

  const [paper] = await sql`SELECT * FROM papers WHERE id = ${paperId}`;
  if (!paper) return Response.json({ error: "Not found" }, { status: 404 });
  if (paper.uploader_user_id === userId) {
    return Response.json(
      { error: "You cannot vote on your own paper" },
      { status: 403 },
    );
  }
  if (paper.status !== "pending_review") {
    return Response.json(
      { error: "Paper is not pending review" },
      { status: 400 },
    );
  }

  // Insert/update vote
  const [existing] =
    await sql`SELECT vote FROM paper_votes WHERE paper_id = ${paperId} AND voter_user_id = ${userId}`;
  if (existing) {
    return Response.json(
      { error: "You have already voted on this paper" },
      { status: 409 },
    );
  }

  await sql`
    INSERT INTO paper_votes (paper_id, voter_user_id, vote, reason)
    VALUES (${paperId}, ${userId}, ${vote}, ${reason || null})
  `;

  // Reward voter with small rep
  await sql`UPDATE user_profiles SET reputation_score = reputation_score + ${REP_VOTE_CAST} WHERE user_id = ${userId}`;

  // Recount and possibly auto-approve/reject
  const [counts] = await sql`
    SELECT
      COUNT(*) FILTER (WHERE vote = 'approve')::int as approves,
      COUNT(*) FILTER (WHERE vote = 'reject')::int as rejects
    FROM paper_votes WHERE paper_id = ${paperId}
  `;

  await sql`UPDATE papers SET approval_votes_count = ${counts.approves}, rejection_votes_count = ${counts.rejects} WHERE id = ${paperId}`;

  let newStatus = null;
  if (counts.approves >= APPROVAL_VOTES_NEEDED) {
    await sql`UPDATE papers SET status = 'approved', approved_at = NOW() WHERE id = ${paperId}`;
    await sql`UPDATE user_profiles SET reputation_score = reputation_score + ${REP_PAPER_APPROVED} WHERE user_id = ${paper.uploader_user_id}`;
    await sql`
      INSERT INTO notifications (user_id, type, payload)
      VALUES (${paper.uploader_user_id}, 'paper_approved', ${JSON.stringify({ paperId })}::jsonb)
    `;
    // Notify subscribers of this course
    const subs =
      await sql`SELECT user_id FROM course_subscriptions WHERE course_id = ${paper.course_id} AND user_id != ${paper.uploader_user_id}`;
    for (const s of subs) {
      await sql`
        INSERT INTO notifications (user_id, type, payload)
        VALUES (${s.user_id}, 'new_paper_in_course', ${JSON.stringify({ paperId, courseId: paper.course_id })}::jsonb)
      `;
    }
    newStatus = "approved";
  } else if (counts.rejects >= REJECTION_VOTES_NEEDED) {
    await sql`UPDATE papers SET status = 'rejected' WHERE id = ${paperId}`;
    await sql`UPDATE user_profiles SET reputation_score = GREATEST(0, reputation_score + ${REP_PAPER_REJECTED}) WHERE user_id = ${paper.uploader_user_id}`;
    await sql`
      INSERT INTO notifications (user_id, type, payload)
      VALUES (${paper.uploader_user_id}, 'paper_rejected', ${JSON.stringify({ paperId })}::jsonb)
    `;
    newStatus = "rejected";
  }

  return Response.json({ ok: true, counts, newStatus });
}
