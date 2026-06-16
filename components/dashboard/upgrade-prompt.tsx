'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'
import { useState, useEffect } from 'react'
import Script from 'next/script'
import { createClient } from '@/lib/supabase/client'
import { PLANS } from '@/components/dashboard/upgrade-client'

export function UpgradePrompt() {
  const [isLoading, setIsLoading] = useState(false)
  const [currency, setCurrency] = useState<'INR' | 'USD'>('USD')
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    (window as any).umami?.track('upgrade-modal-opened');

    // Get user
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id || null))

    // Get currency
    fetch('https://ipapi.co/json/')
      .then((res) => res.json())
      .then((data) => {
        if (data.country_code === 'IN') {
          setCurrency('INR')
        }
      })
      .catch((err) => console.error('IP fetch failed:', err))
  }, [])

  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  /* 
  // RAZORPAY CODE COMMENTED OUT FOR NOW
  const handleUpgrade = async (tier: string) => {
    if (!userId) return;
    setIsLoading(true)
    (window as any).umami?.track('checkout-started', { tier, currency });

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier, userId, currency }),
      })

      const orderData = await response.json()
      if (orderData.error) throw new Error(orderData.error)

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'dummy_razorpay',
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'AI Writing Tool',
        description: `Upgrade to ${tier.toUpperCase()}`,
        order_id: orderData.orderId,
        handler: async function (paymentResp: any) {
          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_payment_id: paymentResp.razorpay_payment_id,
                razorpay_order_id: paymentResp.razorpay_order_id,
                razorpay_signature: paymentResp.razorpay_signature,
                userId,
                tier,
              }),
            })
            const verifyData = await verifyRes.json()
            if (verifyData.success) {
              (window as any).umami?.track('payment-success', { tier, currency });
              alert('Payment verified! Your account is upgraded.')
              window.location.reload()
            } else {
              (window as any).umami?.track('payment-failed', { tier, reason: 'verification_failed' });
              alert('Verification failed: ' + verifyData.error)
            }
          } catch (e) {
             alert('Verification error. Please contact support.')
          }
        },
        theme: {
          color: '#2563EB',
        },
      }

      const rzp = new (window as any).Razorpay(options)
      rzp.on('payment.failed', function (response: any) {
        (window as any).umami?.track('payment-failed', { tier, reason: response.error.description });
        alert(response.error.description)
      })
      rzp.open()
    } catch (error) {
      console.error('Upgrade error:', error)
      alert('Failed to start checkout process.')
    } finally {
      setIsLoading(false)
    }
  }
  */

  const handleWaitlist = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setIsLoading(true)
    try {
      await fetch('https://formspree.io/f/YOUR_FORM_ID', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({ email })
      })
      setSubmitted(true)
      ;(window as any).umami?.track('waitlist-joined');
    } catch (error) {
      console.error('Waitlist error', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="p-6 bg-amber-50 border-amber-200 w-full mt-4">
      {/* <Script src="https://checkout.razorpay.com/v1/checkout.js" /> */}
      
      <div className="flex items-start gap-3 mb-4">
        <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
        <div>
          <h4 className="font-bold text-lg text-amber-900 mb-1">
            Need more?
          </h4>
          <p className="text-sm text-amber-800">
            Join the waitlist for unlimited Premium access.
          </p>
        </div>
      </div>

      {submitted ? (
        <div className="flex items-center gap-2 text-green-700 bg-green-100 p-4 rounded-md">
          <CheckCircle2 className="w-5 h-5" />
          <p className="font-medium">You're on the list — we'll email you when Premium launches!</p>
        </div>
      ) : (
        <form onSubmit={handleWaitlist} className="flex gap-2">
          <input 
            type="email" 
            placeholder="Enter your email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 px-3 py-2 rounded-md border border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
            required
          />
          <Button type="submit" disabled={isLoading}>
            {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Join Waitlist
          </Button>
        </form>
      )}
    </Card>
  )
}
