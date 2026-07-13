import { NextRequest, NextResponse } from 'next/server';
import * as Sentry from "@sentry/nextjs";
import { BillingService } from '@/services/billing.service';
import { createClient } from '@/lib/supabase/server';

const billingService = new BillingService();

export async function POST(request: NextRequest) {
  try {
    const { tier, userId, currency = 'USD' } = await request.json();

    if (!tier || !['pro', 'business'].includes(tier)) {
      return NextResponse.json({ error: 'Invalid tier' }, { status: 400 });
    }

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user || user.id !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const orderData = await billingService.createSubscriptionCheckout(tier as 'pro' | 'business', userId, currency);

    return NextResponse.json(orderData);
  } catch (error) {
    console.error('Checkout error:', error);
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
    );
  }
}
