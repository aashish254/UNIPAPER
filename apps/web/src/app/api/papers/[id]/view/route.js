import sql from "@/app/api/utils/sql";
import { requireAuth } from "@/app/api/utils/auth-helpers";
import {
  REVENUE_PER_AD_VIEW_CENTS,
  UPLOADER_REVENUE_SHARE,
  SCREENSHOT_SUSPENSION_THRESHOLD,
} from "@/app/api/utils/constants";

/**
 * POST /api/papers/[id]/view
 * Body: { adWatched: bool, adImpressionId?: string }
 *
 * Premium users skip the ad requirement.
 * Returns the file URL + a unique watermark token.
 */
export async function POST(request, { params }) {
  const result = await requireAuth();
  if (result.error) return result.error;
  const { userId, profile, session } = result;

  const paperId = parseInt(params.id, 10);
  if (!paperId) return Response.json({ error: "Invalid id" }, { status: 400 });

  const body = await request.json().catch(() => ({}));
  const { adWatched = false, adImpressionId = null } = body;

  const [paper] = await sql`SELECT * FROM papers WHERE id = ${paperId}`;
  if (!paper) return Response.json({ error: "Not found" }, { status: 404 });
  if (paper.status !== "approved") {
    return Response.json({ error: "Paper not yet approved" }, { status: 403 });
  }

  // Check premium
  const [premium] = await sql`
    SELECT id FROM premium_passes WHERE user_id = ${userId} AND expires_at > NOW()
    ORDER BY expires_at DESC LIMIT 1
  `;
  const isPremium = !!premium;

  // Check screenshot suspension
  const [{ count: ssCount }] = await sql`
    SELECT COUNT(*)::int as count FROM screenshot_events
    WHERE user_id = ${userId} AND detected_at > NOW() - INTERVAL '7 days'
  `;
  if (ssCount >= SCREENSHOT_SUSPENSION_THRESHOLD) {
    return Response.json(
      {
        error:
          "Your viewing access has been temporarily suspended due to repeated screenshot detection. Please contact support.",
      },
      { status: 403 },
    );
  }

  if (!isPremium && !adWatched) {
    return Response.json(
      { error: "You must watch the ad to unlock this paper.", needsAd: true },
      { status: 402 },
    );
  }

  // Generate watermark token
  const watermarkToken = generateToken();

  // Compute earnings
  const revenueCents = isPremium ? 0 : REVENUE_PER_AD_VIEW_CENTS;
  const uploaderShareCents = Math.floor(revenueCents * UPLOADER_REVENUE_SHARE);

  // Insert view record + update aggregates (transaction)
  await sql.transaction([
    sql`
      INSERT INTO paper_views (paper_id, viewer_user_id, ad_watched, ad_impression_id, watermark_token, revenue_cents, uploader_share_cents)
      VALUES (${paperId}, ${userId}, ${adWatched && !isPremium}, ${adImpressionId}, ${watermarkToken}, ${revenueCents}, ${uploaderShareCents})
    `,
    sql`
      UPDATE papers SET
        view_count = view_count + 1,
        total_ad_impressions = total_ad_impressions + ${adWatched && !isPremium ? 1 : 0},
        total_earnings_cents = total_earnings_cents + ${revenueCents},
        uploader_earnings_cents = uploader_earnings_cents + ${uploaderShareCents}
      WHERE id = ${paperId}
    `,
    sql`
      UPDATE user_profiles SET
        total_earnings_cents = total_earnings_cents + ${uploaderShareCents},
        available_balance_cents = available_balance_cents + ${uploaderShareCents}
      WHERE user_id = ${paper.uploader_user_id}
    `,
  ]);

  // First-view notification to uploader
  if (paper.view_count === 0 && paper.uploader_user_id !== userId) {
    await sql`
      INSERT INTO notifications (user_id, type, payload)
      VALUES (${paper.uploader_user_id}, 'first_view', ${JSON.stringify({ paperId })}::jsonb)
    `;
  }

  return Response.json({
    fileUrl: paper.file_url,
    mimeType: paper.mime_type,
    watermarkToken,
    watermark: {
      name: profile.display_name || session.user?.name || "Student",
      email: session.user?.email || "",
      timestamp: new Date().toISOString(),
      token: watermarkToken.slice(-6).toUpperCase(),
    },
    isPremium,
  });
}

function generateToken() {
  return Array.from({ length: 4 }, () =>
    Math.random().toString(36).slice(2, 10),
  ).join("");
}
