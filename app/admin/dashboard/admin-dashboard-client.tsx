'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { resetUserUses, updateUserPlan, deleteUser, updateSubscriptionStatus, updateSiteSettings, getUsers, getSubscriptions } from '@/app/actions/admin-data'

export default function AdminDashboardClient({ 
  stats, 
  chartData, 
  initialUsers, 
  totalUsers, 
  initialSubs, 
  initialSettings, 
  analyticsData 
}: any) {
  const [activeTab, setActiveTab] = useState('overview')
  const [users, setUsers] = useState(initialUsers)
  const [subs, setSubs] = useState(initialSubs)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  
  // Settings state
  const [settings, setSettings] = useState(initialSettings)
  const [savingSettings, setSavingSettings] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    const { users: newUsers } = await getUsers(1, search)
    setUsers(newUsers)
  }

  const handlePageChange = async (newPage: number) => {
    setPage(newPage)
    const { users: newUsers } = await getUsers(newPage, search)
    setUsers(newUsers)
  }

  const handleAction = async (action: string, id: string, payload?: any) => {
    try {
      if (action === 'change_plan') {
        await updateUserPlan(id, payload)
      } else if (action === 'reset_uses') {
        await resetUserUses(id)
      } else if (action === 'delete_user') {
        if (confirm('Are you sure you want to delete this user?')) {
          await deleteUser(id)
        }
      } else if (action === 'cancel_sub') {
        await updateSubscriptionStatus(id, 'cancelled')
      } else if (action === 'expire_sub') {
        await updateSubscriptionStatus(id, 'expired')
      }
      // Refresh local data naively for brevity
      if (['change_plan', 'reset_uses', 'delete_user'].includes(action)) {
        const { users: updated } = await getUsers(page, search)
        setUsers(updated)
      } else {
        const updated = await getSubscriptions()
        setSubs(updated)
      }
    } catch (e) {
      alert('Action failed')
    }
  }

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingSettings(true)
    try {
      await updateSiteSettings(settings)
      alert('Settings saved')
    } catch (e) {
      alert('Failed to save settings')
    } finally {
      setSavingSettings(false)
    }
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList className="grid grid-cols-5 mb-8">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="users">Users</TabsTrigger>
        <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
        <TabsTrigger value="settings">Site Settings</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        <div className="grid grid-cols-3 gap-6 mb-8">
          <Card className="p-6">
            <h3 className="text-sm font-medium text-muted-foreground">Total Users</h3>
            <p className="text-3xl font-bold mt-2">{stats.totalUsers}</p>
          </Card>
          <Card className="p-6">
            <h3 className="text-sm font-medium text-muted-foreground">Active Pro</h3>
            <p className="text-3xl font-bold mt-2">{stats.activePro}</p>
          </Card>
          <Card className="p-6">
            <h3 className="text-sm font-medium text-muted-foreground">Active Business</h3>
            <p className="text-3xl font-bold mt-2">{stats.activeBusiness}</p>
          </Card>
          <Card className="p-6">
            <h3 className="text-sm font-medium text-muted-foreground">Humanizations Today</h3>
            <p className="text-3xl font-bold mt-2">{stats.humanizationsToday}</p>
          </Card>
          <Card className="p-6">
            <h3 className="text-sm font-medium text-muted-foreground">Monthly Revenue</h3>
            <p className="text-3xl font-bold mt-2">₹{stats.monthlyRevenue}</p>
          </Card>
          <Card className="p-6">
            <h3 className="text-sm font-medium text-muted-foreground">Free Users</h3>
            <p className="text-3xl font-bold mt-2">{stats.freeUsers}</p>
          </Card>
        </div>
        <Card className="p-6">
          <h3 className="text-lg font-bold mb-4">Humanizations (Last 7 Days)</h3>
          <div className="flex items-end gap-2 h-48">
            {chartData.map((d: any) => (
              <div key={d.date} className="flex-1 flex flex-col items-center gap-2">
                <div 
                  className="w-full bg-blue-500 rounded-t-md" 
                  style={{ height: `${Math.max(5, (d.count / Math.max(...chartData.map((c:any) => c.count || 1))) * 100)}%` }}
                />
                <span className="text-xs text-muted-foreground">{d.date.split('-')[2]}</span>
              </div>
            ))}
          </div>
        </Card>
      </TabsContent>

      <TabsContent value="users">
        <Card className="p-6">
          <form onSubmit={handleSearch} className="flex gap-2 mb-6">
            <Input 
              placeholder="Search by email..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="max-w-sm"
            />
            <Button type="submit">Search</Button>
          </form>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Uses</TableHead>
                  <TableHead>Total Hum.</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u: any) => (
                  <TableRow key={u.id}>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>
                      <Select value={u.plan} onValueChange={(val) => handleAction('change_plan', u.id, val)}>
                        <SelectTrigger className="w-24 h-8"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="free">Free</SelectItem>
                          <SelectItem value="pro">Pro</SelectItem>
                          <SelectItem value="business">Business</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>{u.uses_remaining}</TableCell>
                    <TableCell>{u.total_humanizations}</TableCell>
                    <TableCell>{new Date(u.created_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleAction('reset_uses', u.id)}>Reset Uses</Button>
                        <Button variant="destructive" size="sm" onClick={() => handleAction('delete_user', u.id)}>Delete</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex gap-2 mt-4 justify-end">
            <Button disabled={page === 1} onClick={() => handlePageChange(page - 1)} variant="outline">Prev</Button>
            <Button disabled={users.length < 20} onClick={() => handlePageChange(page + 1)} variant="outline">Next</Button>
          </div>
        </Card>
      </TabsContent>

      <TabsContent value="subscriptions">
        <Card className="p-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Exp.</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subs.map((s: any) => (
                <TableRow key={s.id}>
                  <TableCell>{s.profiles?.email}</TableCell>
                  <TableCell>{s.plan}</TableCell>
                  <TableCell>{s.status}</TableCell>
                  <TableCell>₹{(s.amount || 0)/100}</TableCell>
                  <TableCell>{s.expires_at ? new Date(s.expires_at).toLocaleDateString() : 'N/A'}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleAction('cancel_sub', s.id)}>Cancel</Button>
                      <Button variant="outline" size="sm" onClick={() => handleAction('expire_sub', s.id)}>Expire</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </TabsContent>

      <TabsContent value="settings">
        <Card className="p-6 max-w-2xl">
          <form onSubmit={saveSettings} className="space-y-4">
            <div className="grid gap-2">
              <label className="font-medium">Free Uses Limit</label>
              <Input value={settings.free_uses_limit || ''} onChange={e => setSettings({...settings, free_uses_limit: e.target.value})} />
            </div>
            <div className="grid gap-2">
              <label className="font-medium">Free Words Per Use</label>
              <Input value={settings.free_words_per_use || ''} onChange={e => setSettings({...settings, free_words_per_use: e.target.value})} />
            </div>
            <div className="grid gap-2">
              <label className="font-medium">Pro Plan Price (₹)</label>
              <Input value={settings.pro_plan_price || ''} onChange={e => setSettings({...settings, pro_plan_price: e.target.value})} />
            </div>
            <div className="grid gap-2">
              <label className="font-medium">Business Plan Price (₹)</label>
              <Input value={settings.business_plan_price || ''} onChange={e => setSettings({...settings, business_plan_price: e.target.value})} />
            </div>
            <div className="grid gap-2">
              <label className="font-medium">Maintenance Mode (true/false)</label>
              <Select value={settings.maintenance_mode || 'false'} onValueChange={v => setSettings({...settings, maintenance_mode: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="false">Off</SelectItem>
                  <SelectItem value="true">On</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" disabled={savingSettings}>{savingSettings ? 'Saving...' : 'Save Settings'}</Button>
          </form>
        </Card>
      </TabsContent>

      <TabsContent value="analytics">
        <Card className="p-6">
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-bold mb-4">Mode Usage</h3>
              <ul className="space-y-2">
                {analyticsData.modes.map((m: any) => (
                  <li key={m.name} className="flex justify-between border-b pb-2">
                    <span className="capitalize">{m.name}</span>
                    <span className="font-bold">{m.value} uses</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-4">Conversions</h3>
              <div className="space-y-4">
                <div className="p-4 bg-zinc-100 rounded-lg">
                  <p className="text-sm text-zinc-500">Conversion Rate</p>
                  <p className="text-2xl font-bold">{analyticsData.conversionRate}%</p>
                </div>
                <div className="p-4 bg-zinc-100 rounded-lg">
                  <p className="text-sm text-zinc-500">Avg Uses Before Upgrade</p>
                  <p className="text-2xl font-bold">{analyticsData.avgUsesBeforeUpgrade}</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
