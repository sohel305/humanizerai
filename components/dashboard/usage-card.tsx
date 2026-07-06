'use client'

import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Zap } from 'lucide-react'

interface UsageCardProps {
  tier: string
  wordsUsed: number
  wordsLimit: number
  remainingWords: number
  usagePercentage: number
}

export default function UsageCard({
  tier,
  wordsUsed,
  wordsLimit,
  remainingWords,
  usagePercentage,
}: UsageCardProps) {
  return (
    <Card variant="dopamine" className="p-8 border-4 border-neon-cyan bg-void/90 shadow-stacked-neon-yellow">
      <div className="flex justify-between items-start mb-6 flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-neon-purple rounded-2xl border-2 border-neon-yellow shadow-[3px_3px_0px_#FF3AF2]">
            <Zap className="w-8 h-8 text-neon-yellow fill-neon-yellow animate-pulse" />
          </div>
          <div>
            <h3 className="text-2xl font-black font-outfit uppercase text-white drop-shadow-[2px_2px_0px_#FF3AF2]">
              Usage Status ⚡
            </h3>
            <p className="text-base font-bold text-neon-cyan font-outfit">
              {wordsUsed.toLocaleString()} / {wordsLimit === Infinity ? 'Unlimited' : wordsLimit.toLocaleString()} {tier === 'free' ? 'uses' : 'words'}
            </p>
          </div>
        </div>
        <span className="bg-neon-pink text-void font-bangers text-lg px-4 py-1 border-2 border-neon-yellow shadow-[3px_3px_0px_#00F5D4] uppercase tracking-wider">
          {tier} Plan 🔥
        </span>
      </div>

      <div className="space-y-4">
        <div className="p-1 bg-void border-2 border-neon-purple rounded-full">
          <Progress value={Math.min(usagePercentage, 100)} className="h-4 bg-transparent rounded-full [&>div]:bg-gradient-to-r [&>div]:from-[#FF3AF2] [&>div]:via-[#7B2FFF] [&>div]:to-[#00F5D4]" />
        </div>
        <div className="flex justify-between text-base font-bold font-outfit text-white">
          <span className="text-neon-purple uppercase">Used: {usagePercentage.toFixed(1)}%</span>
          <span className="text-neon-yellow uppercase drop-shadow-[1px_1px_0px_#FF3AF2]">
            {remainingWords.toLocaleString()} remaining
          </span>
        </div>
      </div>

      {usagePercentage >= 90 && (
        <div className="mt-6 p-4 bg-void border-2 border-neon-orange rounded-2xl shadow-[4px_4px_0px_#FF6B35]">
          <p className="text-base text-neon-orange font-bold font-outfit uppercase tracking-wide flex items-center gap-2">
            ⚠️ You&apos;re running low on {tier === 'free' ? 'uses' : 'words'}! Upgrade now to keep humanizing without limits!
          </p>
        </div>
      )}
    </Card>
  )
}
