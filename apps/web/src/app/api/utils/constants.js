// Earnings & revenue share configuration
export const REVENUE_PER_AD_VIEW_CENTS = 2; // 2 cents per ad-watched view
export const UPLOADER_REVENUE_SHARE = 0.4; // 40% to uploader

// Peer-approval thresholds
export const APPROVAL_VOTES_NEEDED = 3;
export const REJECTION_VOTES_NEEDED = 2;

// Withdrawal
export const MIN_WITHDRAWAL_CENTS = 500; // $5.00 minimum

// Referral / premium
export const REFERRAL_PREMIUM_DAYS = 7;
export const PREMIUM_PASS_DAYS = 30;

// Anti-abuse
export const SCREENSHOT_SUSPENSION_THRESHOLD = 3;

// Reputation gains
export const REP_PAPER_APPROVED = 10;
export const REP_PAPER_REJECTED = -5;
export const REP_VOTE_CAST = 1;
export const REP_REQUEST_FULFILLED = 15;

// Badge tiers (by reputation_score)
export const BADGE_TIERS = [
  { min: 0, badge: "newcomer", label: "Newcomer" },
  { min: 25, badge: "contributor", label: "Contributor" },
  { min: 100, badge: "trusted", label: "Trusted" },
  { min: 300, badge: "top_scholar", label: "Top Scholar" },
  { min: 1000, badge: "legend", label: "Legend" },
];

export function badgeForScore(score) {
  let current = BADGE_TIERS[0];
  for (const tier of BADGE_TIERS) {
    if (score >= tier.min) current = tier;
  }
  return current;
}
