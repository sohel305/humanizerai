import { NextRequest, NextResponse } from 'next/server';
import * as Sentry from "@sentry/nextjs";
import { BillingService } from '@/services/billing.service';
import { createClient } from '@/lib/supabase/server';
import { sendPlanPurchaseEmail } from '@/app/lib/email';

const billingService = new BillingService();

export async function POST(request: NextRequest) {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      userId,
      tier 
    } = await request.json();

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || user.id !== userId) {
      return NextResponse.json({ error: 'Unauthorized to upgrade this account' }, { status: 401 });
    }

    const success = await billingService.verifySubscriptionPayment(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      userId,
      tier
    );

    if (!success) {
      return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 });
    }

    if (user.email) {
      const amountStr = tier === 'pro' ? '₹299' : '₹799';
      await sendPlanPurchaseEmail(user.email, tier.toUpperCase(), amountStr);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Payment verification error:', error);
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
    );
  }
}
