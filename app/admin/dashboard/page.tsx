import AdminDashboardClient from './admin-dashboard-client'
import { getDashboardStats, getHumanizationsChartData, getUsers, getSubscriptions, getSiteSettings, getAnalyticsData } from '@/app/actions/admin-data'

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats()
  const chartData = await getHumanizationsChartData()
  const { users, total: totalUsers } = await getUsers(1, '')
  const subs = await getSubscriptions()
  const settings = await getSiteSettings()
  const analyticsData = await getAnalyticsData()

  return (
    <AdminDashboardClient 
      stats={stats}
      chartData={chartData}
      initialUsers={users || []}
      totalUsers={totalUsers}
      initialSubs={subs || []}
      initialSettings={settings || {}}
      analyticsData={analyticsData}
    />
  )
}
