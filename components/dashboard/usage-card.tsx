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
  const tierColors = {
    free: 'bg-blue-50 border-blue-200',
    pro: 'bg-purple-50 border-purple-200',
    business: 'bg-emerald-50 border-emerald-200',
    enterprise: 'bg-amber-50 border-amber-200',
  }

  const tierBadgeColors = {
    free: 'bg-blue-100 text-blue-800',
    pro: 'bg-purple-100 text-purple-800',
    business: 'bg-emerald-100 text-emerald-800',
    enterprise: 'bg-amber-100 text-amber-800',
  }

  return (
    <Card className={`p-6 border ${tierColors[tier as keyof typeof tierColors] || tierColors.free}`}>
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-3">
          <Zap className="w-6 h-6 text-blue-600" />
          <div>
            <h3 className="text-lg font-semibold text-foreground">Usage</h3>
            <p className="text-sm text-muted-foreground">
              {wordsUsed.toLocaleString()} / {wordsLimit === Infinity ? 'Unlimited' : wordsLimit.toLocaleString()} {tier === 'free' ? 'uses' : 'words'}
            </p>
          </div>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${tierBadgeColors[tier as keyof typeof tierBadgeColors] || tierBadgeColors.free}`}
        >
          {tier} Plan
        </span>
      </div>

      <div className="space-y-3">
        <div>
          <Progress value={Math.min(usagePercentage, 100)} className="h-2" />
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Used: {usagePercentage.toFixed(1)}%</span>
          <span className="text-muted-foreground font-medium">
            {remainingWords.toLocaleString()} remaining
          </span>
        </div>
      </div>

      {usagePercentage >= 90 && (
        <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-800">
            You&apos;re running low on {tier === 'free' ? 'uses' : 'words'}. Consider joining the waitlist to upgrade.
          </p>
        </div>
      )}
    </Card>
  )
}
