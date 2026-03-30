import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CheckCircle2, Zap, Lock, TrendingUp } from 'lucide-react'
import { DemoButton } from '@/components/demo-button'

export default function Home() {
  const features = [
    {
      icon: <Zap className="w-6 h-6" />,
      title: 'Humanize Content',
      description: 'Transform AI-generated text to sound naturally human and engaging.',
    },
    {
      icon: <CheckCircle2 className="w-6 h-6" />,
      title: 'Perfect Grammar',
      description: 'Catch and fix grammatical errors with AI-powered suggestions.',
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: 'Optimize Copy',
      description: 'Enhance your writing for clarity, persuasion, and engagement.',
    },
    {
      icon: <Lock className="w-6 h-6" />,
      title: 'Multiple Tones',
      description: 'Adjust your writing tone from formal to casual with one click.',
    },
  ]

  const pricing = [
    {
      tier: 'Free',
      price: '$0',
      words: '900 words/month',
      features: [
        'Humanize & Paraphrase',
        '5 requests/day',
        'Basic word count tool',
        'Ad-supported',
      ],
      cta: 'Get Started',
      highlighted: false,
    },
    {
      tier: 'Pro',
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
      cta: 'Start Free Trial',
      highlighted: true,
    },
    {
      tier: 'Business',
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
      cta: 'Contact Sales',
      highlighted: false,
    },
  ]

  return (
    <main className="min-h-screen bg-gradient-to-b from-background to-background/80">
      {/* Navigation */}
      <nav className="border-b border-border/50 sticky top-0 z-50 bg-background/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-foreground">TextHumanizer</div>
          <div className="flex gap-3 items-center">
            <DemoButton />
            <Link href="/auth/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button>Sign Up Free</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="text-5xl sm:text-6xl font-bold text-foreground mb-6 leading-tight">
          Make Your Content Sound<br />
          <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
            Naturally Human
          </span>
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Transform AI-generated content into authentic, engaging writing. Humanize, paraphrase, perfect grammar, and optimize for any audience with TextHumanizer.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <DemoButton size="lg" />
          <Link href="/auth/sign-up">
            <Button size="lg" variant="outline" className="px-8 py-6 text-lg">
              Sign Up Free
            </Button>
          </Link>
          <Link href="#pricing">
            <Button size="lg" variant="ghost" className="px-8 py-6 text-lg">
              View Pricing
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-8 mt-16 text-center">
          <div>
            <div className="text-4xl font-bold text-foreground">50K+</div>
            <div className="text-sm text-muted-foreground">Active Users</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-foreground">2B+</div>
            <div className="text-sm text-muted-foreground">Words Processed</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-foreground">99.9%</div>
            <div className="text-sm text-muted-foreground">Uptime</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-muted/50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-foreground text-center mb-12">
            Powerful Writing Tools for Everyone
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => (
              <Card key={idx} className="p-6 hover:shadow-lg transition-shadow">
                <div className="text-blue-600 mb-4">{feature.icon}</div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-4xl font-bold text-foreground text-center mb-4">
          Simple, Transparent Pricing
        </h2>
        <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
          Start free with 900 words per month. Upgrade when you need more features and higher limits.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {pricing.map((plan, idx) => (
            <Card
              key={idx}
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
                {plan.tier}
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

              <Link
                href={plan.tier === 'Business' ? '#contact' : '/auth/sign-up'}
              >
                <Button
                  className="w-full mb-8"
                  variant={plan.highlighted ? 'default' : 'outline'}
                >
                  {plan.cta}
                </Button>
              </Link>

              <div className="space-y-4">
                {plan.features.map((feature, fIdx) => (
                  <div key={fIdx} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-foreground">{feature}</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 text-white py-16">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Humanize Your Content?
          </h2>
          <p className="text-lg mb-8 text-blue-100">
            Join thousands of creators, marketers, and businesses using TextHumanizer to create better content.
          </p>
          <Link href="/auth/sign-up">
            <Button
              size="lg"
              variant="secondary"
              className="px-8 py-6 text-lg"
            >
              Get Started Free →
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted/50 border-t border-border/50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2024 TextHumanizer. All rights reserved.</p>
        </div>
      </footer>
    </main>
  )
}
