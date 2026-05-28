import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";

export async function GET() {
  const result = await requireAuth();
  if (result.error) return result.error;
  const { userId, profile } = result;

  const [stats] = await sql`
    SELECT
      COUNT(*) FILTER (WHERE status = 'approved')::int as approved_papers,
      COUNT(*) FILTER (WHERE status = 'pending_review')::int as pending_papers,
      COUNT(*) FILTER (WHERE status = 'rejected')::int as rejected_papers,
      COALESCE(SUM(view_count), 0)::int as total_views,
      COALESCE(SUM(total_ad_impressions), 0)::int as total_ad_impressions
    FROM papers WHERE uploader_user_id = ${userId}
  `;

  // Daily earnings last 30 days
  const daily = await sql`
    SELECT DATE_TRUNC('day', pv.viewed_at) as day,
      SUM(pv.uploader_share_cents)::int as cents
    FROM paper_views pv
    JOIN papers p ON p.id = pv.paper_id
    WHERE p.uploader_user_id = ${userId}
      AND pv.viewed_at > NOW() - INTERVAL '30 days'
    GROUP BY day
    ORDER BY day ASC
  `;

  // Top papers
  const topPapers = await sql`
    SELECT p.id, p.title, p.year, p.semester, p.view_count, p.uploader_earnings_cents,
      c.code as course_code, c.name as course_name,
      et.name as exam_type_name
    FROM papers p
    LEFT JOIN courses c ON c.id = p.course_id
    LEFT JOIN exam_types et ON et.id = p.exam_type_id
    WHERE p.uploader_user_id = ${userId} AND p.status = 'approved'
    ORDER BY p.uploader_earnings_cents DESC
    LIMIT 10
  `;

  return Response.json({
    profile: {
      availableBalanceCents: profile.available_balance_cents,
      totalEarningsCents: profile.total_earnings_cents,
      credits: profile.credits,
      reputationScore: profile.reputation_score,
      badgeLevel: profile.badge_level,
    },
    stats,
    dailyEarnings: daily,
    topPapers,
  });
}
