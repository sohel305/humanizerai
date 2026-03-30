import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { getUserSubscriptionInfo } from '@/lib/auth/helpers'
import { getDemoUserInfo } from '@/app/actions/demo-auth'
import DashboardClient from '@/components/dashboard/dashboard-client'

export default async function DashboardPage() {
  const supabase = await createClient()
  const cookieStore = await cookies()

  // Check for demo session
  const demoSessionId = cookieStore.get('demo_session_id')?.value
  const isDemoUser = cookieStore.get('is_demo_user')?.value === 'true'

  if (isDemoUser && demoSessionId) {
    // Allow demo user access without authentication
    const demoUserInfo = await getDemoUserInfo()
    return (
      <DashboardClient
        userId={demoSessionId}
        email={demoUserInfo.email}
        subscriptionInfo={demoUserInfo}
        isDemoUser={true}
      />
    )
  }

  // Otherwise, require authentication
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
      isDemoUser={false}
    />
  )
}
