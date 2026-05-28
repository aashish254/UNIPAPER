import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";
import { PREMIUM_PASS_DAYS } from "@/app/api/utils/constants";

/**
 * Placeholder activation — in production this would verify a Stripe payment.
 * For now it grants a premium pass directly so the flow can be tested.
 */
export async function POST() {
  const result = await requireAuth();
  if (result.error) return result.error;
  const expires = new Date(
    Date.now() + PREMIUM_PASS_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();
  await sql`
    INSERT INTO premium_passes (user_id, expires_at, source)
    VALUES (${result.userId}, ${expires}, 'paid')
  `;
  return Response.json({ ok: true, expiresAt: expires });
}
