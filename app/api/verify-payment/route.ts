import { NextRequest, NextResponse } from 'next/server'
import * as Sentry from "@sentry/nextjs";
import crypto from 'crypto'
import { createClient } from '@/lib/supabase/server'
import { sendPlanPurchaseEmail } from '@/app/lib/email'

export async function POST(request: NextRequest) {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      userId,
      tier 
    } = await request.json()

    // Verify signature
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
        throw new Error('RAZORPAY_KEY_SECRET is missing');
    }

    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
    const generatedSignature = hmac.digest('hex');

    if (generatedSignature !== razorpay_signature) {
      return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 });
    }

    // Payment is valid, update user's profile
    const supabase = await createClient();

    // Verify requesting user matches target user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || user.id !== userId) {
      return NextResponse.json({ error: 'Unauthorized to upgrade this account' }, { status: 401 });
    }

    // Set end date to +30 days
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);

    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        plan: tier,
        uses_remaining: tier === 'pro' ? 2000 : 5000,
      })
      .eq('id', userId);

    // Record subscription
    await supabase.from('subscriptions').insert({
      user_id: userId,
      plan: tier,
      razorpay_payment_id: razorpay_payment_id,
      amount: tier === 'pro' ? 29900 : 79900,
      started_at: new Date().toISOString(),
      expires_at: endDate.toISOString(),
    });

    if (updateError) {
      console.error('Failed to update profile:', updateError);
      return NextResponse.json({ error: 'Database update failed' }, { status: 500 });
    }

    if (user.email) {
      const amountStr = tier === 'pro' ? '₹299' : '₹799';
      await sendPlanPurchaseEmail(user.email, tier.toUpperCase(), amountStr);
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Payment verification error:', error)
    Sentry.captureException(error, {
      tags: {
        route: "api/verify-payment",
        action: "razorpay_webhook",
        critical: "true",
      },
    });
    return NextResponse.json(
      { error: "Verification failed." },
      { status: 500 }
    )
  }
}
