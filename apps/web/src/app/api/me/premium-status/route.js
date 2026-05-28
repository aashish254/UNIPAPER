import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";

export async function GET() {
  const result = await requireAuth();
  if (result.error) return result.error;
  const [premium] = await sql`
    SELECT * FROM premium_passes WHERE user_id = ${result.userId} AND expires_at > NOW()
    ORDER BY expires_at DESC LIMIT 1
  `;
  return Response.json({
    isPremium: !!premium,
    expiresAt: premium?.expires_at || null,
    source: premium?.source || null,
  });
}
