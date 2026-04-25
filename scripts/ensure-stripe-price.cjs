/**
 * Creates DevLaunch Pro (₹49/mo INR) in Stripe Test mode and writes STRIPE_PRICE_ID to .env.local.
 * Run: node scripts/ensure-stripe-price.cjs
 */
const fs = require("fs")
const path = require("path")
const Stripe = require("stripe")

const envPath = path.join(__dirname, "..", ".env.local")
const raw = fs.readFileSync(envPath, "utf8")
const get = (name) => {
  const m = raw.match(new RegExp(`^${name}=(.+)$`, "m"))
  return m ? m[1].trim() : ""
}

const sk = get("STRIPE_SECRET_KEY")
if (!sk || sk.includes("your_stripe")) {
  console.error("Set STRIPE_SECRET_KEY in .env.local first.")
  process.exit(1)
}

const stripe = new Stripe(sk, { apiVersion: "2025-02-24.acacia" })

;(async () => {
  const existing = await stripe.products.list({ limit: 50, active: true })
  let product = existing.data.find((p) => p.name === "DevLaunch Pro")
  if (!product) {
    product = await stripe.products.create({ name: "DevLaunch Pro" })
    console.log("Created product:", product.id)
  } else {
    console.log("Using product:", product.id)
  }

  const prices = await stripe.prices.list({ product: product.id, active: true, limit: 50 })
  let price = prices.data.find(
    (p) =>
      p.recurring?.interval === "month" &&
      p.currency === "inr" &&
      p.unit_amount === 4900
  )
  if (!price) {
    price = await stripe.prices.create({
      product: product.id,
      unit_amount: 4900,
      currency: "inr",
      recurring: { interval: "month" },
    })
    console.log("Created price:", price.id)
  } else {
    console.log("Using price:", price.id)
  }

  const next = raw.includes("STRIPE_PRICE_ID=")
    ? raw.replace(/^STRIPE_PRICE_ID=.*$/m, `STRIPE_PRICE_ID=${price.id}`)
    : raw + `\nSTRIPE_PRICE_ID=${price.id}`
  fs.writeFileSync(envPath, next)
  console.log("Updated .env.local → STRIPE_PRICE_ID=" + price.id)
})().catch((e) => {
  console.error(e.message || e)
  process.exit(1)
})
