import { RazorpayGateway } from '@/infrastructure/payment/razorpay.gateway';
import { getProductByTier } from '@/lib/products';
import { getDocumentPrice } from '@/lib/doc-pricing';
import { createClient } from '@supabase/supabase-js';

export class BillingService {
  private paymentGateway = new RazorpayGateway();
  private supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  async createSubscriptionCheckout(tier: 'pro' | 'business', userId: string, currency = 'USD'): Promise<{ orderId: string; amount: number; currency: string }> {
    const product = getProductByTier(tier);
    if (!product) throw new Error('Product tier not found');

    const amount = currency === 'INR' ? product.priceInINR : product.priceInUSD;
    const receipt = `receipt_${userId}_${Math.floor(Math.random() * 1000)}`;

    const order = await this.paymentGateway.createOrder(receipt, amount, currency);
    return {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    };
  }

  async verifySubscriptionPayment(
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string,
    userId: string,
    tier: string
  ): Promise<boolean> {
    const isValid = this.paymentGateway.verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
    if (!isValid) return false;

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);

    const { error: updateError } = await this.supabaseAdmin
      .from('profiles')
      .update({
        plan: tier,
        uses_remaining: tier === 'pro' ? 2000 : 5000,
      })
      .eq('id', userId);

    if (updateError) {
      console.error('Failed to update user profile billing info:', updateError);
      throw new Error('Profile update failed');
    }

    await this.supabaseAdmin.from('subscriptions').insert({
      user_id: userId,
      plan: tier,
      razorpay_payment_id: razorpayPaymentId,
      amount: tier === 'pro' ? 29900 : 79900,
      started_at: new Date().toISOString(),
      expires_at: endDate.toISOString(),
    });

    return true;
  }

  async createDocumentCheckout(orderId: string, wordCount: number): Promise<{ razorpayOrderId: string; amount: number; amountLabel: string; currency: string }> {
    const pricing = getDocumentPrice(wordCount);
    
    const receipt = `doc_${orderId}`;
    const order = await this.paymentGateway.createOrder(receipt, pricing.paise, 'INR');

    try {
      await this.supabaseAdmin
        .from('document_orders')
        .update({ razorpay_order_id: order.id, amount_paise: pricing.paise })
        .eq('id', orderId);
    } catch (dbErr) {
      console.warn('DB update failed for document_orders:', dbErr);
    }

    return {
      razorpayOrderId: order.id,
      amount: order.amount,
      amountLabel: pricing.label,
      currency: order.currency,
    };
  }

  verifyDocumentPayment(razorpayOrderId: string, razorpayPaymentId: string, razorpaySignature: string): boolean {
    return this.paymentGateway.verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
  }

  async updateDocumentOrderStatus(orderId: string, paymentId: string, status: string): Promise<void> {
    try {
      await this.supabaseAdmin
        .from('document_orders')
        .update({
          payment_status: 'paid',
          razorpay_payment_id: paymentId,
          status: status,
        })
        .eq('id', orderId);
    } catch (dbErr) {
      console.warn('DB update failed for document order status:', dbErr);
    }
  }
}
