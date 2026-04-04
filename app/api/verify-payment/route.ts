import { NextRequest, NextResponse } from 'next/server'
import * as Sentry from "@sentry/nextjs";
import crypto from 'crypto'
import { createClient } from '@/lib/supabase/server'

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
        subscription_tier: tier,
        words_used_this_month: 0,
        monthly_reset_date: new Date().toISOString(),
        subscription_end_date: endDate.toISOString()
      })
      .eq('id', userId);

    if (updateError) {
      console.error('Failed to update profile:', updateError);
      return NextResponse.json({ error: 'Database update failed' }, { status: 500 });
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Payment verification error:', error)
    Sentry.captureException(error, {
      tags: {
        route: "api/payment/verify",
        action: "razorpay_webhook",
        critical: "true",
      },
    });
    return NextResponse.json(
      { error: error.message || 'Failed to verify payment' },
      { status: 500 }
    )
  }
}
