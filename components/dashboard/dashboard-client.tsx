'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { LogOut, Settings, Zap } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import HumanizeTab from './tabs/humanize-tab'
import ParaphraseTab from './tabs/paraphrase-tab'
import GrammarTab from './tabs/grammar-tab'
import ToneTab from './tabs/tone-tab'
import UsageCard from './usage-card'

interface SubscriptionInfo {
  tier: string
  wordsUsed: number
  wordsLimit: number
  remainingWords: number
}

export default function DashboardClient({
  userId,
  email,
  subscriptionInfo,
  isDemoUser = false,
}: {
  userId: string
  email?: string
  subscriptionInfo: SubscriptionInfo | any
  isDemoUser?: boolean
}) {
  const [activeTab, setActiveTab] = useState('humanize')
  const supabase = createClient()

  const handleLogout = async () => {
    if (isDemoUser) {
      // For demo users, just clear the demo session and redirect
      const { logoutDemoSession } = await import('@/app/actions/demo-auth')
      await logoutDemoSession()
    } else {
      // For real users, sign out via Supabase
      await supabase.auth.signOut()
    }
    window.location.href = '/'
  }

  const usagePercentage = subscriptionInfo
    ? (subscriptionInfo.wordsUsed / subscriptionInfo.wordsLimit) * 100
    : 0

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 sticky top-0 z-50 bg-background/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">HumanizeAI</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Transform AI text into natural human writing</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{email}</span>
              {isDemoUser && (
                <span className="px-2 py-1 text-xs font-semibold bg-blue-500/10 text-blue-700 dark:text-blue-400 rounded-full border border-blue-200 dark:border-blue-900">
                  Demo
                </span>
              )}
            </div>
            {!isDemoUser && (
              <Link href="/dashboard/settings">
                <Button variant="ghost" size="sm">
                  <Settings className="w-4 h-4" />
                </Button>
              </Link>
            )}
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Usage Card */}
        <div className="mb-8">
          <UsageCard
            tier={subscriptionInfo?.tier || 'free'}
            wordsUsed={subscriptionInfo?.wordsUsed || 0}
            wordsLimit={subscriptionInfo?.wordsLimit || 900}
            remainingWords={subscriptionInfo?.remainingWords || 900}
            usagePercentage={usagePercentage}
          />
        </div>

        {/* Tools Section */}
        <Card className="p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 mb-6 gap-2 h-auto p-2">
              <TabsTrigger value="humanize">Humanize</TabsTrigger>
              <TabsTrigger value="paraphrase">Paraphrase</TabsTrigger>
              <TabsTrigger value="grammar">Grammar</TabsTrigger>
              <TabsTrigger value="tone">Tone</TabsTrigger>
            </TabsList>

            <TabsContent value="humanize">
              <HumanizeTab userId={userId} />
            </TabsContent>

            <TabsContent value="paraphrase">
              <ParaphraseTab userId={userId} />
            </TabsContent>

            <TabsContent value="grammar">
              <GrammarTab userId={userId} />
            </TabsContent>

            <TabsContent value="tone">
              <ToneTab userId={userId} />
            </TabsContent>
          </Tabs>
        </Card>

        {/* Upgrade CTA for Free Users */}
        {subscriptionInfo?.tier === 'free' && (
          <div className="mt-8 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg p-6 md:p-8 text-white">
            <h3 className="text-2xl font-bold mb-2">Need more limits?</h3>
            <p className="mb-4 text-blue-100">
              Join the waitlist to get early access and unlimited uses when we launch Premium!
            </p>
            <Link href="/dashboard/upgrade">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                Join Waitlist
              </Button>
            </Link>
          </div>
        )}
      </main>
    </div>
  )
}
