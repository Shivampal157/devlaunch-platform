import Stripe from "stripe"

export function getStripeClient(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not configured")
  }
  return new Stripe(key, {
    apiVersion: "2025-02-24.acacia",
  })
}

export function getProPlanPriceId(): string {
  const priceId = process.env.STRIPE_PRICE_ID
  if (!priceId) {
    throw new Error("STRIPE_PRICE_ID is not configured")
  }
  return priceId
}

export const PRO_PLAN_FEATURES = [
  "Unlimited resume exports",
  "Advanced AI ATS suggestions",
  "Unlimited portfolio projects",
  "Verified Pro badge",
  "Custom domain portfolio",
  "Priority in recruiter search",
  "Early access to new features",
]
