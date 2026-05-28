import sql from "@/app/api/utils/sql";
import { requireAuth, optionalAuth } from "@/app/api/utils/auth-helpers";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const courseId = searchParams.get("courseId");
  const year = searchParams.get("year");
  const semester = searchParams.get("semester");
  const examTypeId = searchParams.get("examTypeId");
  const uploaderUserId = searchParams.get("uploaderUserId");
  const status = searchParams.get("status") || "approved";
  const limit = Math.min(parseInt(searchParams.get("limit") || "50", 10), 200);
  const offset = parseInt(searchParams.get("offset") || "0", 10);

  // Build dynamic query
  const conditions = [`p.status = $1`];
  const values = [status];
  let i = 2;

  if (courseId) {
    conditions.push(`p.course_id = $${i++}`);
    values.push(parseInt(courseId, 10));
  }
  if (year) {
    conditions.push(`p.year = $${i++}`);
    values.push(parseInt(year, 10));
  }
  if (semester) {
    conditions.push(`p.semester = $${i++}`);
    values.push(parseInt(semester, 10));
  }
  if (examTypeId) {
    conditions.push(`p.exam_type_id = $${i++}`);
    values.push(parseInt(examTypeId, 10));
  }
  if (uploaderUserId) {
    conditions.push(`p.uploader_user_id = $${i++}`);
    values.push(uploaderUserId);
  }

  const where = conditions.join(" AND ");
  const query = `
    SELECT p.id, p.course_id, p.exam_type_id, p.year, p.semester, p.title, p.notes,
           p.uploader_user_id, p.status, p.view_count, p.created_at, p.approved_at,
           c.code as course_code, c.name as course_name,
           et.name as exam_type_name,
           up.display_name as uploader_name
    FROM papers p
    LEFT JOIN courses c ON c.id = p.course_id
    LEFT JOIN exam_types et ON et.id = p.exam_type_id
    LEFT JOIN user_profiles up ON up.user_id = p.uploader_user_id
    WHERE ${where}
    ORDER BY p.year DESC, p.semester DESC, p.created_at DESC
    LIMIT $${i++} OFFSET $${i++}
  `;
  values.push(limit, offset);

  const rows = await sql(query, values);
  return Response.json({ papers: rows });
}

export async function POST(request) {
  const result = await requireAuth();
  if (result.error) return result.error;
  const { userId } = result;

  const body = await request.json();
  const {
    courseId,
    examTypeId,
    year,
    semester,
    fileUrl,
    fileHashSha256,
    pageCount,
    mimeType,
    title,
    notes,
  } = body;

  if (
    !courseId ||
    !examTypeId ||
    !year ||
    !semester ||
    !fileUrl ||
    !fileHashSha256
  ) {
    return Response.json({ error: "Missing required fields" }, { status: 400 });
  }

  // Duplicate hash check
  const [dup] =
    await sql`SELECT id, course_id, year, semester FROM papers WHERE file_hash_sha256 = ${fileHashSha256} LIMIT 1`;
  if (dup) {
    return Response.json(
      {
        error: "This exact file has already been uploaded.",
        duplicate: dup,
      },
      { status: 409 },
    );
  }

  const [paper] = await sql`
    INSERT INTO papers (course_id, exam_type_id, year, semester, file_url, file_hash_sha256, page_count, mime_type, uploader_user_id, status, title, notes)
    VALUES (${courseId}, ${examTypeId}, ${year}, ${semester}, ${fileUrl}, ${fileHashSha256}, ${pageCount || null}, ${mimeType || null}, ${userId}, 'pending_review', ${title || null}, ${notes || null})
    RETURNING *
  `;

  // Check if it fulfills any open request
  const [openRequest] = await sql`
    SELECT id, requester_user_id, bounty_credits FROM paper_requests
    WHERE status = 'open' AND course_id = ${courseId} AND year = ${year}
      AND (exam_type_id IS NULL OR exam_type_id = ${examTypeId})
    ORDER BY bounty_credits DESC LIMIT 1
  `;
  if (openRequest) {
    await sql`
      UPDATE paper_requests
      SET fulfilled_by_paper_id = ${paper.id}, status = 'fulfilled', fulfilled_at = NOW()
      WHERE id = ${openRequest.id}
    `;
    // Notify requester
    await sql`
      INSERT INTO notifications (user_id, type, payload)
      VALUES (${openRequest.requester_user_id}, 'request_fulfilled', ${JSON.stringify({ paperId: paper.id, requestId: openRequest.id })}::jsonb)
    `;
  }

  return Response.json({ paper });
}
