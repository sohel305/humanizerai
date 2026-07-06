'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { LogOut, Settings } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import HumanizeTab from './tabs/humanize-tab'
import ParaphraseTab from './tabs/paraphrase-tab'
import GrammarTab from './tabs/grammar-tab'
import ToneTab from './tabs/tone-tab'
import UsageCard from './usage-card'
import { FloatingShapes } from '@/components/ui/floating-shapes'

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
      const { logoutDemoSession } = await import('@/app/actions/demo-auth')
      await logoutDemoSession()
    } else {
      await supabase.auth.signOut()
    }
    window.location.href = '/'
  }

  const usagePercentage = subscriptionInfo
    ? (subscriptionInfo.wordsUsed / subscriptionInfo.wordsLimit) * 100
    : 0

  return (
    <div className="min-h-screen bg-void text-foreground relative overflow-hidden">
      <FloatingShapes />

      {/* Header */}
      <header className="border-b-4 border-dashed border-neon-purple sticky top-0 z-50 bg-void/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center flex-wrap gap-4">
          <Link href="/humanizer.html" className="group">
            <h1 className="text-3xl font-black font-outfit uppercase tracking-wider text-white drop-shadow-[2px_2px_0px_#FF3AF2] group-hover:text-neon-yellow transition-colors flex items-center gap-2">
              <span className="text-neon-pink">⚡</span> DEF BOT DASHBOARD
            </h1>
            <p className="text-xs font-bold text-neon-cyan uppercase tracking-wider mt-0.5">Transform AI text into 100% human writing</p>
          </Link>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 bg-void/80 px-4 py-2 rounded-full border-2 border-neon-cyan shadow-[2px_2px_0px_#7B2FFF]">
              <span className="text-sm font-bold font-outfit text-white">{email}</span>
              {isDemoUser && (
                <span className="px-3 py-0.5 text-xs font-bangers tracking-wider uppercase bg-neon-yellow text-void rounded-full border border-neon-pink shadow-[1px_1px_0px_#FF3AF2]">
                  Demo ⚡
                </span>
              )}
            </div>
            {!isDemoUser && (
              <Link href="/dashboard/settings">
                <Button variant="secondary" size="sm" className="font-bold border-2 border-neon-cyan shadow-[2px_2px_0px_#00F5D4]">
                  <Settings className="w-4 h-4 mr-1" /> Settings
                </Button>
              </Link>
            )}
            <Button variant="outline" size="sm" onClick={handleLogout} className="font-bold border-2 border-neon-pink text-neon-pink hover:bg-neon-pink hover:text-void shadow-[2px_2px_0px_#FF3AF2]">
              <LogOut className="w-4 h-4 mr-1" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        {/* Usage Card */}
        <div className="mb-10">
          <UsageCard
            tier={subscriptionInfo?.tier || 'free'}
            wordsUsed={subscriptionInfo?.wordsUsed || 0}
            wordsLimit={subscriptionInfo?.wordsLimit || 4}
            remainingWords={subscriptionInfo?.remainingWords || 4}
            usagePercentage={usagePercentage}
          />
        </div>

        {/* Tools Section */}
        <Card variant="dopamine" className="p-8 border-4 border-neon-cyan bg-void/90 shadow-stacked-neon-yellow">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 mb-8 gap-3 h-auto p-3 bg-void/80 border-2 border-neon-purple rounded-2xl shadow-[4px_4px_0px_#FF3AF2]">
              <TabsTrigger value="humanize" className="py-3 text-base font-black font-outfit uppercase tracking-wider data-[state=active]:bg-neon-pink data-[state=active]:text-white data-[state=active]:shadow-[2px_2px_0px_#FFE600] rounded-xl transition-all">
                Humanize ⚡
              </TabsTrigger>
              <TabsTrigger value="paraphrase" className="py-3 text-base font-black font-outfit uppercase tracking-wider data-[state=active]:bg-neon-purple data-[state=active]:text-white data-[state=active]:shadow-[2px_2px_0px_#00F5D4] rounded-xl transition-all">
                Paraphrase 🔄
              </TabsTrigger>
              <TabsTrigger value="grammar" className="py-3 text-base font-black font-outfit uppercase tracking-wider data-[state=active]:bg-neon-cyan data-[state=active]:text-void data-[state=active]:shadow-[2px_2px_0px_#FF3AF2] rounded-xl transition-all">
                Grammar ✔️
              </TabsTrigger>
              <TabsTrigger value="tone" className="py-3 text-base font-black font-outfit uppercase tracking-wider data-[state=active]:bg-neon-yellow data-[state=active]:text-void data-[state=active]:shadow-[2px_2px_0px_#7B2FFF] rounded-xl transition-all">
                Tone 🎨
              </TabsTrigger>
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
          <div className="mt-12 bg-gradient-to-r from-[#FF3AF2] via-[#7B2FFF] to-[#00F5D4] rounded-3xl p-8 sm:p-12 border-4 border-neon-yellow shadow-stacked-neon-pink text-white relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div>
                <h3 className="text-3xl sm:text-4xl font-black font-outfit uppercase tracking-wide mb-3 drop-shadow-[2px_2px_0px_#0D0D1A]">
                  NEED UNLIMITED POWER? 🔥
                </h3>
                <p className="text-lg sm:text-xl font-bold text-white/90 font-outfit max-w-xl">
                  Join the VIP waitlist to get early access and unlimited AI humanizations when we launch Premium!
                </p>
              </div>
              <Link href="/pricing" className="w-full md:w-auto shrink-0">
                <Button variant="neon" size="lg" className="w-full md:w-auto h-16 px-10 text-xl font-black tracking-widest uppercase shadow-[6px_6px_0px_#0D0D1A]">
                  Join VIP Waitlist 🚀
                </Button>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
