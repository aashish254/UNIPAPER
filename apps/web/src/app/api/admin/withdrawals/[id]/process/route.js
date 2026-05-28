import sql from "@/app/api/utils/sql";
import { requireAdmin } from "@/app/api/utils/auth-helpers";

export async function POST(request, { params }) {
  const result = await requireAdmin();
  if (result.error) return result.error;
  const id = parseInt(params.id, 10);
  const { status, notes } = await request.json();
  if (!["processing", "paid", "rejected"].includes(status)) {
    return Response.json({ error: "Invalid status" }, { status: 400 });
  }
  const [withdrawal] =
    await sql`SELECT * FROM withdrawal_requests WHERE id = ${id}`;
  if (!withdrawal)
    return Response.json({ error: "Not found" }, { status: 404 });

  if (status === "rejected" && withdrawal.status !== "rejected") {
    // Refund balance
    await sql`UPDATE user_profiles SET available_balance_cents = available_balance_cents + ${withdrawal.amount_cents} WHERE user_id = ${withdrawal.user_id}`;
  }
  await sql`
    UPDATE withdrawal_requests SET status = ${status}, admin_notes = ${notes || null}, processed_at = NOW()
    WHERE id = ${id}
  `;
  await sql`
    INSERT INTO notifications (user_id, type, payload)
    VALUES (${withdrawal.user_id}, 'withdrawal_update', ${JSON.stringify({ id, status })}::jsonb)
  `;
  return Response.json({ ok: true });
}
