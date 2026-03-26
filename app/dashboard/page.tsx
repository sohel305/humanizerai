import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getUserSubscriptionInfo } from '@/lib/auth/helpers'
import DashboardClient from '@/components/dashboard/dashboard-client'

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const subscriptionInfo = await getUserSubscriptionInfo(user.id)

  return (
    <DashboardClient
      userId={user.id}
      email={user.email}
      subscriptionInfo={subscriptionInfo}
    />
  )
}
