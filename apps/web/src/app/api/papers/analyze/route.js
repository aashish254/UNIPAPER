/**
 * POST /api/papers/analyze
 * Body: { imageBase64: string (data URL) }
 *
 * Uses GPT-4 Vision to extract metadata from the first page of an exam paper.
 * Returns suggested course code, course name, exam type, year, semester.
 */
import { requireAuth } from "@/app/api/utils/auth-helpers";

export async function POST(request) {
  const result = await requireAuth();
  if (result.error) return result.error;

  const body = await request.json();
  const { imageBase64 } = body;
  if (!imageBase64) {
    return Response.json({ error: "imageBase64 required" }, { status: 400 });
  }

  try {
    const response = await fetch("/integrations/gpt-vision/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `You are analyzing the first page of a university exam paper. Extract the following fields and respond with ONLY a JSON object (no markdown, no explanation):
{
  "courseCode": "the course code like MAT2001 or CS101, or null if not visible",
  "courseName": "the full course name, or null",
  "examType": "one of: CAT 1, CAT 2, Mid-Sem, Term End, Final, Quiz, Assignment, Lab Exam, or null",
  "year": "the academic year as a 4-digit number like 2024, or null",
  "semester": "the semester number (1-8) as integer, or null",
  "universityName": "the university name if visible, or null"
}`,
              },
              { type: "image_url", image_url: { url: imageBase64 } },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`GPT Vision returned ${response.status}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content || "{}";
    // Try to parse JSON from the content (strip code fences if any)
    const cleaned = content
      .replace(/```json\s*/g, "")
      .replace(/```\s*/g, "")
      .trim();
    let parsed = {};
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      // Fallback: try to find a JSON object substring
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (match) parsed = JSON.parse(match[0]);
    }
    return Response.json({ suggested: parsed });
  } catch (err) {
    console.error("OCR error:", err);
    return Response.json(
      { error: "Could not analyze the paper", suggested: {} },
      { status: 200 },
    );
  }
}
