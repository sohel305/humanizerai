import { NextRequest, NextResponse } from 'next/server'
import * as Sentry from "@sentry/nextjs";
import { getProductByTier } from '@/lib/products'
import { createClient } from '@/lib/supabase/server'
import { razorpay } from '@/lib/razorpay'

export async function POST(request: NextRequest) {
  try {
    const { tier, userId, currency = 'USD' } = await request.json()

    // Validate inputs
    if (!tier || !['pro', 'business'].includes(tier)) {
      return NextResponse.json(
        { error: 'Invalid tier' },
        { status: 400 }
      )
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID required' },
        { status: 400 }
      )
    }

    // Get product
    const product = getProductByTier(tier as 'pro' | 'business')
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 400 }
      )
    }

    // Verify user
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user || user.id !== userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const amount = currency === 'INR' ? product.priceInINR : product.priceInUSD;

    // Create Razorpay checkout order
    const order = await razorpay.orders.create({
      amount: amount,
      currency: currency,
      receipt: `receipt_${userId}_${Math.floor(Math.random() * 1000)}`,
      notes: {
        userId,
        tier,
      }
    });

    if (!order) {
      throw new Error("Razorpay returned no order object.");
    }

    return NextResponse.json({ 
      orderId: order.id,
      amount: order.amount,
      currency: order.currency
    })
  } catch (error) {
    console.error('Checkout error:', error)
    Sentry.captureException(error, {
      tags: {
        route: "api/checkout",
        action: "razorpay_order_creation",
        critical: "true",
      },
    });
    return NextResponse.json(
      { error: "Payment init failed." },
      { status: 500 }
    )
  }
}
