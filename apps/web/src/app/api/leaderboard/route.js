import sql from "@/app/api/utils/sql";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const period = searchParams.get("period") || "all"; // all|month|week

  let interval = null;
  if (period === "week") interval = "7 days";
  else if (period === "month") interval = "30 days";

  const rows = interval
    ? await sql`
        SELECT up.user_id, up.display_name, up.reputation_score, up.badge_level,
          COUNT(p.id)::int as paper_count,
          COALESCE(SUM(p.view_count), 0)::int as total_views
        FROM user_profiles up
        LEFT JOIN papers p ON p.uploader_user_id = up.user_id AND p.status = 'approved' AND p.approved_at > NOW() - (${interval}::interval)
        GROUP BY up.user_id, up.display_name, up.reputation_score, up.badge_level
        HAVING COUNT(p.id) > 0
        ORDER BY paper_count DESC, total_views DESC
        LIMIT 50
      `
    : await sql`
        SELECT up.user_id, up.display_name, up.reputation_score, up.badge_level,
          COUNT(p.id)::int as paper_count,
          COALESCE(SUM(p.view_count), 0)::int as total_views
        FROM user_profiles up
        LEFT JOIN papers p ON p.uploader_user_id = up.user_id AND p.status = 'approved'
        GROUP BY up.user_id, up.display_name, up.reputation_score, up.badge_level
        HAVING up.reputation_score > 0 OR COUNT(p.id) > 0
        ORDER BY up.reputation_score DESC, paper_count DESC
        LIMIT 50
      `;

  return Response.json({ leaderboard: rows });
}
