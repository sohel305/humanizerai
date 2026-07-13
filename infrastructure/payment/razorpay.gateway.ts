import Razorpay from 'razorpay';
import crypto from 'crypto';
import { IPaymentProvider, PaymentOrder } from '@/packages/core/contracts/provider.interface';

export class RazorpayGateway implements IPaymentProvider {
  private razorpay: Razorpay | null = null;
  private keySecret: string | undefined;

  constructor() {
    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    this.keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (keyId && this.keySecret) {
      this.razorpay = new Razorpay({
        key_id: keyId,
        key_secret: this.keySecret,
      });
    }
  }

  async createOrder(orderId: string, amount: number, currency: string): Promise<PaymentOrder> {
    if (this.razorpay) {
      const razorpayOrder = await this.razorpay.orders.create({
        amount: amount, // standard pricing expected in sub-units (paise/cents)
        currency: currency,
        receipt: orderId.startsWith('receipt_') ? orderId : `doc_${orderId}`,
        notes: { orderId: String(orderId) },
      });

      return {
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
      };
    } else {
      // Mock payment fallback if Razorpay credentials are not set
      console.warn('Razorpay keys missing. Simulating mock payment order.');
      return {
        id: `order_mock_${Date.now()}`,
        amount: amount,
        currency: currency,
      };
    }
  }

  verifySignature(orderId: string, paymentId: string, signature: string): boolean {
    if (!this.keySecret) {
      // If key is missing, mock pass
      console.warn('Razorpay Key Secret missing. Simulating signature match.');
      return true;
    }
    
    // Support mock signature pass for local/demo runs
    if (signature === 'mock_signature' && orderId.startsWith('order_mock_')) {
      return true;
    }

    const expectedSignature = crypto
      .createHmac('sha256', this.keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    return expectedSignature === signature;
  }
}
