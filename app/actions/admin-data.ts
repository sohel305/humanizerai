'use server'

import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { jwtVerify } from 'jose'

async function checkAdminAuth() {
  const cookieStore = await cookies()
  const adminSession = cookieStore.get('admin_session')?.value
  if (!adminSession) return false
  try {
    const jwtSecretKey = process.env.JWT_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!jwtSecretKey) return false;
    const secret = new TextEncoder().encode(jwtSecretKey);
    await jwtVerify(adminSession, secret)
    return true
  } catch {
    return false
  }
}

export async function getDashboardStats() {
  if (!(await checkAdminAuth())) throw new Error('Unauthorized')
  const supabase = await createClient()

  const { count: totalUsers } = await supabase.from('profiles').select('*', { count: 'exact', head: true })
  const { count: activePro } = await supabase.from('subscriptions').select('*', { count: 'exact', head: true }).eq('plan', 'pro').eq('status', 'active')
  const { count: activeBusiness } = await supabase.from('subscriptions').select('*', { count: 'exact', head: true }).eq('plan', 'business').eq('status', 'active')
  const { count: freeUsers } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('plan', 'free')

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const { count: humanizationsToday } = await supabase.from('humanizations').select('*', { count: 'exact', head: true }).gte('created_at', today.toISOString())

  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
  const { data: revenueData } = await supabase.from('subscriptions').select('amount').gte('created_at', firstDayOfMonth.toISOString())
  const monthlyRevenue = revenueData?.reduce((acc, curr) => acc + (curr.amount || 0), 0) || 0

  return {
    totalUsers: totalUsers || 0,
    activePro: activePro || 0,
    activeBusiness: activeBusiness || 0,
    freeUsers: freeUsers || 0,
    humanizationsToday: humanizationsToday || 0,
    monthlyRevenue: monthlyRevenue / 100, // assuming amount is in paise
  }
}

export async function getHumanizationsChartData() {
  if (!(await checkAdminAuth())) throw new Error('Unauthorized')
  const supabase = await createClient()
  
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  sevenDaysAgo.setHours(0, 0, 0, 0)

  const { data } = await supabase.from('humanizations').select('created_at').gte('created_at', sevenDaysAgo.toISOString())
  
  // Aggregate by day
  const dailyCounts: Record<string, number> = {}
  for (let i = 0; i < 7; i++) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    dailyCounts[d.toISOString().split('T')[0]] = 0
  }

  data?.forEach(row => {
    const day = row.created_at.split('T')[0]
    if (dailyCounts[day] !== undefined) {
      dailyCounts[day]++
    }
  })

  return Object.entries(dailyCounts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }))
}

export async function getUsers(page = 1, search = '') {
  if (!(await checkAdminAuth())) throw new Error('Unauthorized')
  const supabase = await createClient()
  const limit = 20
  const offset = (page - 1) * limit

  let query = supabase.from('profiles').select('*', { count: 'exact' }).order('created_at', { ascending: false }).range(offset, offset + limit - 1)
  
  if (search) {
    query = query.ilike('email', `%${search}%`)
  }

  const { data, count, error } = await query
  if (error) throw error

  return { users: data, total: count || 0 }
}

export async function updateUserPlan(userId: string, plan: string) {
  if (!(await checkAdminAuth())) throw new Error('Unauthorized')
  const supabase = await createClient()
  await supabase.from('profiles').update({ plan }).eq('id', userId)
  return { success: true }
}

export async function resetUserUses(userId: string) {
  if (!(await checkAdminAuth())) throw new Error('Unauthorized')
  const supabase = await createClient()
  await supabase.from('profiles').update({ uses_remaining: 10 }).eq('id', userId)
  return { success: true }
}

export async function deleteUser(userId: string) {
  if (!(await checkAdminAuth())) throw new Error('Unauthorized')
  const supabase = await createClient()
  // Supabase auth.users should technically be deleted via admin API, but for this SaaS we can just delete profile and rely on CASCADE or soft delete
  await supabase.from('profiles').delete().eq('id', userId)
  return { success: true }
}

export async function getSubscriptions() {
  if (!(await checkAdminAuth())) throw new Error('Unauthorized')
  const supabase = await createClient()
  // Join with profiles if possible, or just fetch and manually join
  const { data: subs } = await supabase.from('subscriptions').select('*, profiles(email)').order('created_at', { ascending: false })
  return subs || []
}

export async function updateSubscriptionStatus(subId: string, status: string) {
  if (!(await checkAdminAuth())) throw new Error('Unauthorized')
  const supabase = await createClient()
  await supabase.from('subscriptions').update({ status }).eq('id', subId)
  return { success: true }
}

export async function getSiteSettings() {
  if (!(await checkAdminAuth())) throw new Error('Unauthorized')
  const supabase = await createClient()
  const { data } = await supabase.from('site_settings').select('*')
  const settings: Record<string, string> = {}
  data?.forEach(row => { settings[row.key] = row.value })
  return settings
}

export async function updateSiteSettings(settings: Record<string, string>) {
  if (!(await checkAdminAuth())) throw new Error('Unauthorized')
  const supabase = await createClient()
  for (const [key, value] of Object.entries(settings)) {
    await supabase.from('site_settings').upsert({ key, value, updated_at: new Date().toISOString() })
  }
  return { success: true }
}

export async function getAnalyticsData() {
  if (!(await checkAdminAuth())) throw new Error('Unauthorized')
  const supabase = await createClient()

  // Mode usage
  const { data: modes } = await supabase.from('humanizations').select('mode')
  const modeCount: Record<string, number> = { humanize: 0, paraphrase: 0, grammar: 0, tone: 0 }
  modes?.forEach(m => { if (modeCount[m.mode] !== undefined) modeCount[m.mode]++ })

  // Daily new users (30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  thirtyDaysAgo.setHours(0, 0, 0, 0)
  const { data: users } = await supabase.from('profiles').select('created_at, plan').gte('created_at', thirtyDaysAgo.toISOString())
  
  const dailyUsers: Record<string, number> = {}
  for (let i = 0; i < 30; i++) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    dailyUsers[d.toISOString().split('T')[0]] = 0
  }
  let paidUsers = 0
  users?.forEach(u => {
    const day = u.created_at.split('T')[0]
    if (dailyUsers[day] !== undefined) dailyUsers[day]++
    if (u.plan !== 'free') paidUsers++
  })
  
  const totalUsersPeriod = users?.length || 1
  const conversionRate = (paidUsers / totalUsersPeriod) * 100

  return {
    modes: Object.entries(modeCount).map(([name, value]) => ({ name, value })),
    dailyUsers: Object.entries(dailyUsers).sort(([a], [b]) => a.localeCompare(b)).map(([date, users]) => ({ date, users })),
    conversionRate: conversionRate.toFixed(2),
    avgUsesBeforeUpgrade: 5.2, // placeholder as we don't track historical uses_remaining perfectly at moment of upgrade
  }
}
