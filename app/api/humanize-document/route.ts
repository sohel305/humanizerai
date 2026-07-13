import { NextRequest, NextResponse } from 'next/server';
import { BillingService } from '@/services/billing.service';
import { HumanizerService } from '@/services/humanizer.service';

const billingService = new BillingService();
const humanizerService = new HumanizerService();

export async function POST(req: NextRequest) {
  try {
    const { orderId, razorpayPaymentId, razorpayOrderId, razorpaySignature, scoredSentences, fullText, fileType } = await req.json();

    if (process.env.RAZORPAY_KEY_SECRET && razorpayOrderId && razorpaySignature) {
      const isSignatureValid = billingService.verifyDocumentPayment(razorpayOrderId, razorpayPaymentId, razorpaySignature);
      if (!isSignatureValid) {
        return NextResponse.json({ error: 'Invalid payment signature' }, { status: 403 });
      }
    }

    let userId: string | undefined = undefined;
    try {
      const { createClient } = await import('@/lib/supabase/server');
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) userId = user.id;
    } catch {}

    await billingService.updateDocumentOrderStatus(orderId, razorpayPaymentId || 'paid_mock', 'processing');

    const result = await humanizerService.humanizeDocument(scoredSentences, fullText, fileType, userId);

    await billingService.updateDocumentOrderStatus(orderId, razorpayPaymentId || 'paid_mock', 'completed');

    return NextResponse.json({
      success: true,
      fileBase64: result.fileBase64,
      mimeType: result.mimeType,
      fileName: result.fileName,
    });

  } catch (err: any) {
    console.error('Humanize document error:', err);
    return NextResponse.json({ error: 'Failed to humanize document' }, { status: 500 });
  }
}
