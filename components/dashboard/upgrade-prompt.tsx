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

  const handleUpgrade = async (tier: string) => {
    if (!userId) return;
    setIsLoading(true)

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
              alert('Payment verified! Your account is upgraded.')
              window.location.reload()
            } else {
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

  const activePlans = PLANS(currency).filter(p => p.tier !== 'free')

  return (
    <Card className="p-6 bg-amber-50 border-amber-200 w-full mb-8">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      
      <div className="flex items-start gap-3 mb-6">
        <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
        <div>
          <h4 className="font-bold text-lg text-amber-900 mb-1">
            Monthly Word Limit Reached
          </h4>
          <p className="text-sm text-amber-800">
            You have used up your free tier word limit. Upgrade to Pro or Business below to instantly double your capacity and unlock all premium features.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        {activePlans.map((plan) => (
          <Card key={plan.tier} className={`p-6 border-2 ${plan.highlighted ? 'border-blue-500 bg-white' : 'border-border bg-white/50'}`}>
            <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
            <div className="mb-4">
              <span className="text-3xl font-bold">{plan.price}</span>
              <span className="text-muted-foreground">{plan.period}</span>
            </div>
            <div className="text-sm font-semibold text-blue-600 mb-6">{plan.words}</div>
            
            <Button 
              className="w-full mb-6" 
              variant={plan.highlighted ? 'default' : 'outline'}
              disabled={isLoading || !userId}
              onClick={() => handleUpgrade(plan.tier)}
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {plan.cta}
            </Button>

            <div className="space-y-3">
              {plan.features.slice(0, 4).map((feature, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                  <span className="text-xs text-foreground/80">{feature}</span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </Card>
  )
}
