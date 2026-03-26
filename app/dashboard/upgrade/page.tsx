import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import UpgradeClient from '@/components/dashboard/upgrade-client'
import { getUserSubscriptionInfo } from '@/lib/auth/helpers'

export default async function UpgradePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const subscriptionInfo = await getUserSubscriptionInfo(user.id)

  return (
    <UpgradeClient
      userId={user.id}
      currentTier={subscriptionInfo?.tier || 'free'}
    />
  )
}
