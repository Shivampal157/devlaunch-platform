import { getStripeClient } from "@/lib/stripe/client"
import { createAdminClient } from "@/lib/supabase/admin"
import { NextResponse } from "next/server"
import type Stripe from "stripe"

export async function POST(request: Request) {
  const body = await request.text()
  const signature = request.headers.get("stripe-signature")
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!webhookSecret) {
    return NextResponse.json({ error: "Stripe webhook is not configured" }, { status: 503 })
  }

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 })
  }

  let stripe
  try {
    stripe = getStripeClient()
  } catch {
    return NextResponse.json({ error: "Stripe is not configured" }, { status: 503 })
  }

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      webhookSecret
    )
  } catch (err) {
    console.error("Webhook signature verification failed:", err)
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
  }

  const supabase = createAdminClient()

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.user_id
        if (!userId) break

        await supabase.from("users").update({ plan: "pro" } as object).eq("id", userId)
        
        let periodEnd: string | null = null
        if (session.subscription) {
          try {
            const sub = await stripe.subscriptions.retrieve(session.subscription as string)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const subAny = sub as any
            periodEnd = subAny.current_period_end
              ? new Date(subAny.current_period_end * 1000).toISOString()
              : null
          } catch {}
        }

        await supabase.from("subscriptions").upsert({
          user_id: userId,
          stripe_customer_id: session.customer as string,
          stripe_subscription_id: session.subscription as string,
          plan: "pro",
          status: "active",
          current_period_end: periodEnd,
        } as object, { onConflict: "user_id" } as object)
        break
      }

      case "customer.subscription.deleted": {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const sub = event.data.object as any
        const userId = sub.metadata?.user_id
        if (!userId) break

        await supabase.from("users").update({ plan: "free" } as object).eq("id", userId)
        await supabase.from("subscriptions").update({ status: "cancelled", plan: "free" } as object).eq("stripe_subscription_id", sub.id)
        break
      }

      case "customer.subscription.updated": {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const sub = event.data.object as any
        await supabase.from("subscriptions").update({
          status: sub.status,
          current_period_end: sub.current_period_end
            ? new Date(sub.current_period_end * 1000).toISOString()
            : null,
        } as object).eq("stripe_subscription_id", sub.id)
        break
      }
    }
  } catch (error) {
    console.error("Webhook handler error:", error)
    return NextResponse.json({ error: "Handler failed" }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
