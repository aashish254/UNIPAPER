import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";

export async function GET() {
  const result = await requireAuth();
  if (result.error) return result.error;
  const [{ count }] = await sql`
    SELECT COUNT(*)::int as count FROM user_profiles WHERE referred_by_user_id = ${result.userId}
  `;
  return Response.json({
    referralCode: result.profile.referral_code,
    referredCount: count,
  });
}
