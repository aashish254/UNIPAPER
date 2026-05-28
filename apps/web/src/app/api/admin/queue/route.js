import sql from "@/app/api/utils/sql";
import { requireAdmin } from "@/app/api/utils/auth-helpers";

export async function GET() {
  const result = await requireAdmin();
  if (result.error) return result.error;

  const [universities, programs, courses, papers, reports, ssEvents] =
    await Promise.all([
      sql`SELECT * FROM universities WHERE status = 'pending' ORDER BY created_at DESC LIMIT 100`,
      sql`
      SELECT p.*, u.name as university_name FROM programs p
      LEFT JOIN universities u ON u.id = p.university_id
      WHERE p.status = 'pending' ORDER BY p.created_at DESC LIMIT 100
    `,
      sql`
      SELECT c.*, p.name as program_name, u.name as university_name FROM courses c
      LEFT JOIN programs p ON p.id = c.program_id
      LEFT JOIN universities u ON u.id = p.university_id
      WHERE c.status = 'pending' ORDER BY c.created_at DESC LIMIT 100
    `,
      sql`
      SELECT p.*, c.code as course_code, c.name as course_name, et.name as exam_type_name,
        up.display_name as uploader_name
      FROM papers p
      LEFT JOIN courses c ON c.id = p.course_id
      LEFT JOIN exam_types et ON et.id = p.exam_type_id
      LEFT JOIN user_profiles up ON up.user_id = p.uploader_user_id
      WHERE p.status = 'pending_review' ORDER BY p.created_at DESC LIMIT 100
    `,
      sql`
      SELECT r.*, p.title as paper_title, p.id as paper_id_ref, up.display_name as reporter_name
      FROM paper_reports r
      LEFT JOIN papers p ON p.id = r.paper_id
      LEFT JOIN user_profiles up ON up.user_id = r.reporter_user_id
      WHERE r.status = 'open' ORDER BY r.created_at DESC LIMIT 100
    `,
      sql`
      SELECT se.*, up.display_name as user_name FROM screenshot_events se
      LEFT JOIN user_profiles up ON up.user_id = se.user_id
      ORDER BY se.detected_at DESC LIMIT 100
    `,
    ]);

  return Response.json({
    universities,
    programs,
    courses,
    papers,
    reports,
    screenshotEvents: ssEvents,
  });
}
