import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertCircle } from 'lucide-react'

export function UpgradePrompt() {
  return (
    <Card className="p-4 bg-amber-50 border-amber-200">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h4 className="font-semibold text-sm text-amber-900 mb-1">
            Monthly Word Limit Reached
          </h4>
          <p className="text-sm text-amber-800 mb-3">
            You have used up your free tier word limit (900 words/month). Upgrade to Pro or Business to continue using all features.
          </p>
          <Link href="/dashboard/upgrade">
            <Button size="sm" className="bg-amber-600 hover:bg-amber-700">
              Upgrade Now
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  )
}
