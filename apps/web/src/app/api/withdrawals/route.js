import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";
import { MIN_WITHDRAWAL_CENTS } from "@/app/api/utils/constants";

export async function GET() {
  const result = await requireAuth();
  if (result.error) return result.error;
  const rows = await sql`
    SELECT * FROM withdrawal_requests WHERE user_id = ${result.userId} ORDER BY created_at DESC LIMIT 50
  `;
  return Response.json({ withdrawals: rows });
}

export async function POST(request) {
  const result = await requireAuth();
  if (result.error) return result.error;
  const body = await request.json();
  const { amountCents, payoutMethod, payoutDetails } = body;
  const amt = parseInt(amountCents, 10);
  if (!amt || amt < MIN_WITHDRAWAL_CENTS) {
    return Response.json(
      {
        error: `Minimum withdrawal is $${(MIN_WITHDRAWAL_CENTS / 100).toFixed(2)}`,
      },
      { status: 400 },
    );
  }
  if (amt > result.profile.available_balance_cents) {
    return Response.json({ error: "Insufficient balance" }, { status: 400 });
  }
  if (!payoutMethod || !payoutDetails) {
    return Response.json(
      { error: "Payout method and details required" },
      { status: 400 },
    );
  }

  await sql.transaction([
    sql`UPDATE user_profiles SET available_balance_cents = available_balance_cents - ${amt} WHERE user_id = ${result.userId}`,
    sql`
      INSERT INTO withdrawal_requests (user_id, amount_cents, payout_method, payout_details, status)
      VALUES (${result.userId}, ${amt}, ${payoutMethod}, ${payoutDetails}, 'requested')
    `,
  ]);

  return Response.json({ ok: true });
}
