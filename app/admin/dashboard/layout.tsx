import { Metadata } from 'next'
import { ReactNode } from 'react'
import Link from 'next/link'
import { LogOut, LayoutDashboard, Users, CreditCard, Settings, BarChart } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Admin Dashboard | TextHumanizer',
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-zinc-900 text-zinc-300 flex flex-col shrink-0">
        <div className="p-6">
          <h2 className="text-xl font-bold text-white tracking-tight">Admin Panel</h2>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          <div className="flex items-center gap-3 px-3 py-2 text-white bg-zinc-800 rounded-md">
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-medium">Dashboard</span>
          </div>
        </nav>
        <div className="p-4">
          <Link href="/api/admin/logout" className="flex items-center gap-3 px-3 py-2 text-zinc-400 hover:text-white transition-colors rounded-md">
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white border-b border-zinc-200 px-8 py-4">
          <h1 className="text-xl font-semibold text-zinc-800">Dashboard</h1>
        </header>
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
