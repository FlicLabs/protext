export type ProtextPlanId =
  | "protext_pro_monthly"
  | "protext_pro_annual"
  | "protext_team_monthly";

export interface ProtextCheckoutPlan {
  id: ProtextPlanId;
  name: string;
  priceUsd: number;
  priceDisplay: string;
  cadence: string;
  sublabel?: string;
  badge?: string;
  summary: string;
  ctaLabel: string;
  billingNote: string;
  features: readonly string[];
  stripeUrl: string;
}

/**
 * Live Stripe Payment Links (Persist Ventures Stripe account, auto-attributed via
 * rsio-capi client_reference_id=rvid_<vid> + metadata.domain=protext.org).
 */
export const PROTEXT_STRIPE_LINKS: Record<ProtextPlanId, string> = {
  protext_pro_monthly:
    process.env.NEXT_PUBLIC_PROTEXT_STRIPE_PRO_MONTHLY ||
    "https://buy.stripe.com/9B6eVebXs1RG4eEgAld7s30",
  protext_pro_annual:
    process.env.NEXT_PUBLIC_PROTEXT_STRIPE_PRO_ANNUAL ||
    "https://buy.stripe.com/fZu8wQf9E2VK26w97Td7s31",
  protext_team_monthly:
    process.env.NEXT_PUBLIC_PROTEXT_STRIPE_TEAM_MONTHLY ||
    "https://buy.stripe.com/6oU5kE4v02VK3aA83Pd7s32",
};

export const PROTEXT_PLANS: readonly ProtextCheckoutPlan[] = [
  {
    id: "protext_pro_monthly",
    name: "Hosted Pro (Monthly)",
    priceUsd: 9,
    priceDisplay: "$9",
    cadence: "/ month",
    summary:
      "Managed portable AI memory & OpenID Connect vault hosted on protext.org with zero self-hosting maintenance.",
    ctaLabel: "Start Hosted Pro — $9/mo",
    billingNote: "Billed monthly via Stripe · Cancel anytime",
    features: [
      "Managed cloud vault hosted on protext.org",
      "Unlimited verified OpenID Connect app connections",
      "Portable signed JSON & provenance receipt exports",
      "Priority handle & vault recovery support",
    ],
    stripeUrl: PROTEXT_STRIPE_LINKS.protext_pro_monthly,
  },
  {
    id: "protext_pro_annual",
    name: "Hosted Pro (Annual)",
    priceUsd: 79,
    priceDisplay: "$79",
    cadence: "/ year",
    sublabel: "$6.58/mo equivalent — Save 27%",
    badge: "Best Value",
    summary:
      "Full-year managed cloud context vault on protext.org for power users carrying memory across AI tools.",
    ctaLabel: "Start Annual Pro — $79/yr",
    billingNote: "Billed $79 yearly via Stripe · Cancel anytime",
    features: [
      "Everything in Hosted Pro for 12 full months",
      "Unlimited OIDC sign-ins and consented context bundles",
      "Full portable export and verifiable provenance logs",
      "Priority email support from the Protext maintainers",
    ],
    stripeUrl: PROTEXT_STRIPE_LINKS.protext_pro_annual,
  },
  {
    id: "protext_team_monthly",
    name: "Developer & Team",
    priceUsd: 49,
    priceDisplay: "$49",
    cadence: "/ month",
    summary:
      "For AI apps, agents, and teams integrating Sign in with Protext (PROTEXT/0.1) in production.",
    ctaLabel: "Start Developer & Team — $49/mo",
    billingNote: "Billed monthly via Stripe · Cancel anytime",
    features: [
      "Verified OIDC Relying-Party app registration badge",
      "Higher JWKS, OAuth 2.1, and context_token rate limits",
      "Reusable item-level consent templates for AI agents",
      "Direct OIDC / PKCE integration support",
    ],
    stripeUrl: PROTEXT_STRIPE_LINKS.protext_team_monthly,
  },
] as const;

export function getProtextPlanById(
  id: string | null | undefined,
): ProtextCheckoutPlan | undefined {
  if (!id) return undefined;
  return PROTEXT_PLANS.find((plan) => plan.id === id);
}
