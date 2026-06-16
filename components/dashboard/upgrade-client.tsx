'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle2, ArrowLeft, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import Script from 'next/script'

export const PLANS = (currency: 'INR' | 'USD') => [
  {
    tier: 'free',
    name: 'Free',
    price: currency === 'INR' ? '₹0' : '$0',
    period: 'Forever free',
    words: '10 uses (400 words/use)',
    features: [
      'Humanize & Paraphrase',
      '10 requests total',
      'Basic word count tool',
      'Ad-supported',
    ],
    cta: 'Current Plan',
    highlighted: false,
    ctaDisabled: true,
  },
  {
    tier: 'pro',
    name: 'Pro',
    price: currency === 'INR' ? '₹449' : '$9.99',
    period: '/month',
    words: 'Unlimited uses (2000 words/use)',
    features: [
      'All features unlocked',
      'Unlimited requests',
      'No ads',
      'API access (500k words)',
      'Email support',
    ],
    cta: 'Upgrade to Pro',
    highlighted: true,
    ctaDisabled: false,
  },
  {
    tier: 'business',
    name: 'Business',
    price: currency === 'INR' ? '₹1099' : '$25.00',
    period: '/month',
    words: 'Unlimited uses (5000 words/use)',
    features: [
      'Team collaboration (5 members)',
      'Batch processing',
      'API access (5M words)',
      'Priority 24hr support',
      'Usage analytics',
    ],
    cta: 'Upgrade to Business',
    highlighted: false,
    ctaDisabled: false,
  },
]

export default function UpgradeClient({
  userId,
  currentTier,
}: {
  userId: string
  currentTier: string
}) {
  const [isLoading, setIsLoading] = useState(false)
  const [currency, setCurrency] = useState<'INR' | 'USD'>('USD')

  useEffect(() => {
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
  // RAZORPAY COMMENTED OUT
  const handleUpgrade = async (tier: string) => {
    if (tier === currentTier) return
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
      ;(window as any).umami?.track('waitlist-joined', { source: 'upgrade_page' });
    } catch (error) {
      console.error('Waitlist error', error)
    } finally {
      setIsLoading(false)
    }
  }

  const activePlans = PLANS(currency)

  return (
    <div className="min-h-screen bg-background">
      {/* <Script src="https://checkout.razorpay.com/v1/checkout.js" /> */}
      
      <header className="border-b border-border/50 sticky top-0 z-50 bg-background/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Upgrade Your Plan
          </h1>
          <p className="text-lg text-muted-foreground">
            Choose the perfect plan for your needs and get unlimited access.
          </p>
        </div>

        <div className="max-w-xl mx-auto">
          <Card className="p-8 text-center border-2 border-blue-200 bg-blue-50">
            <h2 className="text-2xl font-bold text-blue-900 mb-4">Premium is Coming Soon</h2>
            <p className="text-blue-800 mb-8">
              We're currently putting the finishing touches on our premium plans. 
              Join the waitlist to get early access and an exclusive discount when we launch!
            </p>

            {submitted ? (
              <div className="flex items-center justify-center gap-2 text-green-700 bg-green-100 p-4 rounded-md">
                <CheckCircle2 className="w-5 h-5" />
                <p className="font-medium">You're on the list — we'll email you when Premium launches!</p>
              </div>
            ) : (
              <form onSubmit={handleWaitlist} className="flex flex-col gap-4">
                <input 
                  type="email" 
                  placeholder="Enter your email address" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-md border border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                  {isLoading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : null}
                  Join the Waitlist
                </Button>
              </form>
            )}
          </Card>
        </div>
      </main>
    </div>
  )
}
