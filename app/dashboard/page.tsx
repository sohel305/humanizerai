import { createClient } from '@/lib/supabase/server'
import { getUserSubscriptionInfo } from '@/lib/auth/helpers'
import DashboardClient from '@/components/dashboard/dashboard-client'

export default async function DashboardPage() {
  const supabase = await createClient()

  // Get current user if authenticated
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // If user is authenticated, show their dashboard with their subscription
  if (user) {
    const subscriptionInfo = await getUserSubscriptionInfo(user.id)
    return (
      <DashboardClient
        userId={user.id}
        email={user.email}
        subscriptionInfo={subscriptionInfo}
        isDemoUser={false}
      />
    )
  }

  // If no user, show FREE TIER demo (no auth required - anyone can use it)
  const freeUserInfo = {
    tier: 'free',
    wordsUsed: 0,
    wordsLimit: 900,
    remainingWords: 900,
  }

  return (
    <DashboardClient
      userId="free-tier-visitor"
      email="Free Tier User"
      subscriptionInfo={freeUserInfo}
      isDemoUser={true}
    />
  )
}
