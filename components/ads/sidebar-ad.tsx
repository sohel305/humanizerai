'use client'

import { useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { trackAdImpression } from '@/lib/ads'

export default function SidebarAd({ userId }: { userId: string }) {
  useEffect(() => {
    // Track impression
    trackAdImpression(userId, 'sidebar', 'meta')

    // Initialize Meta ads if available
    if (window.fbq) {
      window.fbq('track', 'ViewContent', {
        value: 0,
        currency: 'USD',
      })
    }
  }, [userId])

  return (
    <div className="hidden lg:block sticky top-20">
      <Card className="p-4 bg-muted/50">
        <div className="w-80 h-96 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg border border-blue-200 flex items-center justify-center">
          <div className="text-center p-4">
            <div className="text-sm text-muted-foreground font-semibold">
              Advertisement
            </div>
            <div className="mt-2 text-xs text-muted-foreground">
              {/* Meta ads will render here */}
              <div id="fb-root" />
              <ins
                className="adsbygoogle"
                style={{
                  display: 'block',
                  width: '300px',
                  height: '600px',
                }}
                data-ad-client="ca-pub-xxxxxxxxxxxxxxxx"
                data-ad-slot="xxxxxxxx"
              />
            </div>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Upgrade to Pro to remove ads
        </p>
      </Card>
    </div>
  )
}
