import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { getDocumentPrice } from '@/lib/doc-pricing';
import { createClient } from '@supabase/supabase-js';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret',
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder'
);

export async function POST(req: NextRequest) {
  try {
    const { orderId, wordCount } = await req.json();

    if (!orderId || !wordCount) {
      return NextResponse.json({ error: 'Missing orderId or wordCount' }, { status: 400 });
    }

    const pricing = getDocumentPrice(wordCount);

    if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
      const razorpayOrder = await razorpay.orders.create({
        amount: pricing.paise,
        currency: 'INR',
        receipt: `doc_${orderId}`,
        notes: { orderId: String(orderId), wordCount: String(wordCount) },
      });

      try {
        await supabase
          .from('document_orders')
          .update({ razorpay_order_id: razorpayOrder.id, amount_paise: pricing.paise })
          .eq('id', orderId);
      } catch (dbErr) {
        console.warn('DB update fallback:', dbErr);
      }

      return NextResponse.json({
        razorpayOrderId: razorpayOrder.id,
        amount: pricing.paise,
        amountLabel: pricing.label,
        currency: 'INR',
      });
    } else {
      // Fallback mock order ID if keys missing in local dev
      const mockOrderId = `order_mock_${Date.now()}`;
      return NextResponse.json({
        razorpayOrderId: mockOrderId,
        amount: pricing.paise,
        amountLabel: pricing.label,
        currency: 'INR',
      });
    }
  } catch (err) {
    console.error('Doc checkout error:', err);
    return NextResponse.json({ error: 'Payment initiation failed' }, { status: 500 });
  }
}
