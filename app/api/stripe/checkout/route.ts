import { createClient } from "@/lib/supabase/server"
import { getStripeClient, getProPlanPriceId } from "@/lib/stripe/client"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const { origin } = new URL(request.url)
  
  try {
    const stripe = getStripeClient()
    const proPlanPriceId = getProPlanPriceId()
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: dbUser } = await supabase
      .from("users")
      .select("email, name")
      .eq("id", user.id)
      .single()

    // Check for existing Stripe customer
    const { data: subscription } = await supabase
      .from("subscriptions")
      .select("stripe_customer_id")
      .eq("user_id", user.id)
      .single()

    let customerId = subscription?.stripe_customer_id

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: dbUser?.email ?? user.email ?? "",
        name: dbUser?.name ?? undefined,
        metadata: { user_id: user.id },
      })
      customerId = customer.id
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: proPlanPriceId, quantity: 1 }],
      success_url: `${origin}/dashboard?upgraded=true`,
      cancel_url: `${origin}/settings`,
      customer_email: customerId ? undefined : (user.email ?? undefined),
      metadata: { user_id: user.id },
      subscription_data: {
        metadata: { user_id: user.id },
      },
    })

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error("Stripe checkout error:", error)
    return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 })
  }
}
