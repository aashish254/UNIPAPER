import sql from "@/app/api/utils/sql";
import { optionalAuth } from "@/app/api/utils/auth-helpers";

/**
 * Mobile/web home feed: recent papers from subscribed courses + trending.
 */
export async function GET() {
  const { userId } = await optionalAuth();

  let subscribed = [];
  if (userId) {
    subscribed = await sql`
      SELECT p.id, p.title, p.year, p.semester, p.view_count, p.created_at,
        c.code as course_code, c.name as course_name, et.name as exam_type_name,
        up.display_name as uploader_name
      FROM papers p
      JOIN course_subscriptions s ON s.course_id = p.course_id AND s.user_id = ${userId}
      LEFT JOIN courses c ON c.id = p.course_id
      LEFT JOIN exam_types et ON et.id = p.exam_type_id
      LEFT JOIN user_profiles up ON up.user_id = p.uploader_user_id
      WHERE p.status = 'approved'
      ORDER BY p.approved_at DESC
      LIMIT 20
    `;
  }

  const trending = await sql`
    SELECT p.id, p.title, p.year, p.semester, p.view_count, p.created_at,
      c.code as course_code, c.name as course_name, et.name as exam_type_name,
      u.name as university_name,
      up.display_name as uploader_name
    FROM papers p
    LEFT JOIN courses c ON c.id = p.course_id
    LEFT JOIN programs pr ON pr.id = c.program_id
    LEFT JOIN universities u ON u.id = pr.university_id
    LEFT JOIN exam_types et ON et.id = p.exam_type_id
    LEFT JOIN user_profiles up ON up.user_id = p.uploader_user_id
    WHERE p.status = 'approved'
    ORDER BY p.view_count DESC, p.approved_at DESC
    LIMIT 20
  `;

  return Response.json({ subscribed, trending });
}
