import { NextRequest, NextResponse } from 'next/server';
import { BillingService } from '@/services/billing.service';

const billingService = new BillingService();

export async function POST(req: NextRequest) {
  try {
    const { orderId, wordCount } = await req.json();

    if (!orderId || !wordCount) {
      return NextResponse.json({ error: 'Missing orderId or wordCount' }, { status: 400 });
    }

    const checkoutData = await billingService.createDocumentCheckout(orderId, wordCount);

    return NextResponse.json(checkoutData);
  } catch (err) {
    console.error('Doc checkout error:', err);
    return NextResponse.json({ error: 'Payment initiation failed' }, { status: 500 });
  }
}
