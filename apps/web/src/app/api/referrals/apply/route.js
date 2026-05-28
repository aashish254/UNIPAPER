import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";
import { REFERRAL_PREMIUM_DAYS } from "@/app/api/utils/constants";

export async function POST(request) {
  const result = await requireAuth();
  if (result.error) return result.error;
  const { referralCode } = await request.json();
  if (!referralCode)
    return Response.json({ error: "Code required" }, { status: 400 });

  if (result.profile.referred_by_user_id) {
    return Response.json(
      { error: "You have already used a referral code" },
      { status: 409 },
    );
  }

  const [referrer] = await sql`
    SELECT user_id FROM user_profiles WHERE referral_code = ${referralCode.trim().toUpperCase()}
  `;
  if (!referrer)
    return Response.json({ error: "Invalid code" }, { status: 404 });
  if (referrer.user_id === result.userId) {
    return Response.json(
      { error: "You cannot refer yourself" },
      { status: 400 },
    );
  }

  // Grant premium to both users
  const expires = new Date(
    Date.now() + REFERRAL_PREMIUM_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();
  await sql.transaction([
    sql`UPDATE user_profiles SET referred_by_user_id = ${referrer.user_id} WHERE user_id = ${result.userId}`,
    sql`INSERT INTO premium_passes (user_id, expires_at, source) VALUES (${result.userId}, ${expires}, 'referral_credit')`,
    sql`INSERT INTO premium_passes (user_id, expires_at, source) VALUES (${referrer.user_id}, ${expires}, 'referral_credit')`,
    sql`
      INSERT INTO notifications (user_id, type, payload)
      VALUES (${referrer.user_id}, 'referral_used', ${JSON.stringify({ days: REFERRAL_PREMIUM_DAYS })}::jsonb)
    `,
  ]);

  return Response.json({ ok: true, premiumDays: REFERRAL_PREMIUM_DAYS });
}
