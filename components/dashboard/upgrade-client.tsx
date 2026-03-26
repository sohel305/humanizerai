'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { Stripe } from '@stripe/stripe-js'
import { useState } from 'react'

const PLANS = [
  {
    tier: 'free',
    name: 'Free',
    price: '$0',
    period: 'Forever free',
    words: '900 words/month',
    features: [
      'Humanize & Paraphrase',
      '5 requests/day',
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
    price: '$9.99',
    period: '/month',
    words: '45,000 words/month',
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
    price: '$49.99',
    period: '/month',
    words: '450,000 words/month',
    features: [
      'Team collaboration (5 members)',
      'Advanced plagiarism detection',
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

  const handleUpgrade = async (tier: string) => {
    if (tier === currentTier) return

    setIsLoading(true)
    try {
      // Call checkout API
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tier,
          userId,
        }),
      })

      const { sessionId } = await response.json()

      // Redirect to Stripe checkout
      if (sessionId) {
        const stripe = await import('@stripe/stripe-js').then((m) =>
          m.loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)
        )
        await stripe?.redirectToCheckout({ sessionId })
      }
    } catch (error) {
      console.error('Upgrade error:', error)
      alert('Failed to start checkout. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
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
            Choose the perfect plan for your needs and get unlimited access to all features.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PLANS.map((plan) => (
            <Card
              key={plan.tier}
              className={`p-8 relative transition-all ${
                plan.highlighted
                  ? 'border-blue-600 border-2 shadow-2xl scale-105'
                  : 'border-border'
              }`}
            >
              {plan.highlighted && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                    Most Popular
                  </span>
                </div>
              )}

              <h3 className="text-2xl font-bold text-foreground mb-2">
                {plan.name}
              </h3>
              <div className="mb-6">
                <div className="text-4xl font-bold text-foreground">
                  {plan.price}
                  <span className="text-lg font-normal text-muted-foreground ml-2">
                    {plan.period}
                  </span>
                </div>
                <div className="text-sm text-blue-600 font-semibold mt-2">
                  {plan.words}
                </div>
              </div>

              <Button
                className="w-full mb-8"
                variant={plan.highlighted ? 'default' : 'outline'}
                disabled={plan.ctaDisabled || isLoading}
                onClick={() => handleUpgrade(plan.tier)}
              >
                {plan.cta}
              </Button>

              <div className="space-y-4">
                {plan.features.map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-foreground">{feature}</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>

        {/* FAQ */}
        <div className="mt-16 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-foreground mb-8 text-center">
            Frequently Asked Questions
          </h2>

          <div className="space-y-6">
            <div className="p-4 border border-border/50 rounded-lg">
              <h4 className="font-semibold text-foreground mb-2">
                Can I change or cancel my plan?
              </h4>
              <p className="text-sm text-muted-foreground">
                Yes, you can upgrade or downgrade your plan anytime. Changes take
                effect immediately for upgrades, or at the end of your billing cycle
                for downgrades.
              </p>
            </div>

            <div className="p-4 border border-border/50 rounded-lg">
              <h4 className="font-semibold text-foreground mb-2">
                What payment methods do you accept?
              </h4>
              <p className="text-sm text-muted-foreground">
                We accept all major credit cards (Visa, Mastercard, American Express)
                and other payment methods through Stripe.
              </p>
            </div>

            <div className="p-4 border border-border/50 rounded-lg">
              <h4 className="font-semibold text-foreground mb-2">
                What happens when I exceed my monthly word limit?
              </h4>
              <p className="text-sm text-muted-foreground">
                You&apos;ll be notified when you reach 80% of your limit. You can continue
                using features until you reach 100%, after which you&apos;ll need to upgrade
                or wait for your monthly reset.
              </p>
            </div>

            <div className="p-4 border border-border/50 rounded-lg">
              <h4 className="font-semibold text-foreground mb-2">
                Do you offer refunds?
              </h4>
              <p className="text-sm text-muted-foreground">
                We offer a 7-day money-back guarantee for all plans. If you&apos;re not
                satisfied, contact our support team for a full refund.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
