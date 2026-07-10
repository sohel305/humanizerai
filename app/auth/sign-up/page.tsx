'use client'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import ToolsDropdown from '@/components/nav/tools-dropdown'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'

export default function SignUpPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [featureIdx, setFeatureIdx] = useState(0)
  const router = useRouter()

  const features = [
    "⚡ 50,000 words quota every month",
    "🎯 100% bypass against Turnitin & GPTZero",
    "🎨 all 6 tone modes + custom parameters",
    "🚀 priority GPU DeepSeek speed processing"
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setFeatureIdx((prev) => (prev + 1) % features.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [features.length])

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    if (password !== repeatPassword) {
      setError('Passwords do not match')
      setIsLoading(false)
      return
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed')
      }
      
      // Auto-login instantly since account is confirmed via API
      const { data: loginData, error: loginErr } = await supabase.auth.signInWithPassword({ email, password })
      if (loginErr) {
        console.warn('Auto-login notice:', loginErr.message)
      } else if (loginData?.session) {
        localStorage.setItem(
          'sb-xdrnhkgklnyrtxwklzse-auth-token',
          JSON.stringify(loginData.session)
        )
      }
      
      window.location.assign('/humanizer.html')
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F1A] text-[#F1EFE8] font-sans relative">
      {/* NAVBAR */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-[#0B0F1A]/85 border-b border-[#2C2C2A] py-4 px-6 md:px-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 no-underline group">
            <div className="w-10 h-10 rounded-full border-2 border-[#7F77DD] flex items-center justify-center shadow-[0_0_12px_rgba(127,119,221,0.25)] transition-all">
              <span className="text-lg">⚡</span>
            </div>
            <span className="text-[#CECBF6] font-heading font-bold text-2xl tracking-tight">DEF BOT</span>
          </Link>

          <div className="hidden md:flex items-center gap-8 font-medium text-sm text-[#888780]">
            <Link href="/" className="hover:text-[#F1EFE8] transition-colors">Home</Link>
            <ToolsDropdown />
            <Link href="/#features" className="hover:text-[#F1EFE8] transition-colors">Blog</Link>
            <Link href="/#compare" className="hover:text-[#F1EFE8] transition-colors">Compare</Link>
            <Link href="/#detector" className="hover:text-[#F1EFE8] transition-colors">Detector</Link>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/auth/login"
              className="px-6 py-2 rounded-full font-heading font-semibold text-sm border border-[#2C2C2A] text-[#CECBF6] hover:bg-[#11162A] transition-all"
            >
              Log In
            </Link>
          </div>
        </div>
      </nav>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-10 pt-28 pb-16 relative z-10">
        <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-10 items-center bg-[#11162A] border border-[#2C2C2A] rounded-2xl p-6 sm:p-12 shadow-2xl">
          
          {/* Left Panel (desktop only) */}
          <div className="hidden md:flex flex-col justify-center pr-8 border-r border-[#2C2C2A]">
            <h1 className="text-4xl lg:text-5xl font-heading font-bold text-[#F1EFE8] mb-4 leading-tight tracking-tight">
              welcome back bestie 👋
            </h1>
            <p className="text-[#888780] text-base mb-8 leading-relaxed">
              create your account in 10 seconds and start humanizing up to 109 words immediately fr fr.
            </p>

            {/* Rotating Feature Box */}
            <div className="bg-[#1D2440]/80 border border-[#2C2C2A] rounded-xl p-6 min-h-[90px] flex items-center justify-center text-center">
              <div
                key={featureIdx}
                className="text-base sm:text-lg font-heading font-semibold text-[#CECBF6] transition-all duration-500 transform animate-[rotateCopy_3s_ease_infinite]"
              >
                {features[featureIdx]}
              </div>
            </div>
          </div>

          {/* Right Panel (Form) */}
          <div className="flex flex-col justify-center">
            <div className="mb-6">
              <h2 className="text-3xl font-heading font-bold text-[#F1EFE8] mb-2">
                Sign Up Free
              </h2>
              <p className="text-sm text-[#888780]">
                No credit card required. Instant 7 uses.
              </p>
            </div>

            <form onSubmit={handleSignUp} className="flex flex-col gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="email" className="font-heading uppercase font-semibold text-[#888780] tracking-wider text-xs">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 bg-[#1D2440] border border-[#2C2C2A] text-[#F1EFE8] font-sans rounded-xl focus:border-[#00F5D4] focus:ring-1 focus:ring-[#00F5D4] px-4"
                />
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="password" className="font-heading uppercase font-semibold text-[#888780] tracking-wider text-xs">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 bg-[#1D2440] border border-[#2C2C2A] text-[#F1EFE8] font-sans rounded-xl focus:border-[#00F5D4] focus:ring-1 focus:ring-[#00F5D4] px-4"
                />
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="repeatPassword" className="font-heading uppercase font-semibold text-[#888780] tracking-wider text-xs">
                  Repeat Password
                </Label>
                <Input
                  id="repeatPassword"
                  type="password"
                  placeholder="••••••••"
                  required
                  value={repeatPassword}
                  onChange={(e) => setRepeatPassword(e.target.value)}
                  className="h-11 bg-[#1D2440] border border-[#2C2C2A] text-[#F1EFE8] font-sans rounded-xl focus:border-[#00F5D4] focus:ring-1 focus:ring-[#00F5D4] px-4"
                />
              </div>

              {error && (
                <p className="p-3 bg-[#1D2440] border border-[#FFE600] text-[#FFE600] font-medium rounded-xl text-xs">
                  ⚠️ {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 py-3 bg-[#378ADD] text-white font-heading font-semibold text-base rounded-full hover:brightness-110 shadow-lg shadow-[#378ADD]/20 transition-all mt-2"
              >
                {isLoading ? 'Creating account... ⚡' : 'Sign Up Free →'}
              </Button>

              <div className="mt-3 text-center text-sm font-sans text-[#888780]">
                Already have an account?{' '}
                <Link
                  href="/auth/login"
                  className="text-[#00F5D4] font-semibold hover:underline ml-1"
                >
                  Log In
                </Link>
              </div>
            </form>
          </div>

        </div>
      </div>
    </div>
  )
}
