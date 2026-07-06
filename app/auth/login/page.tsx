'use client'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { FloatingShapes } from '@/components/ui/floating-shapes'

export default function Page() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      router.push('/protected')
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10 bg-void text-foreground relative overflow-hidden">
      <FloatingShapes />
      
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <Link href="/humanizer.html" className="text-3xl font-black font-outfit uppercase tracking-wider text-white hover:text-neon-yellow transition-colors inline-flex items-center gap-2 drop-shadow-[2px_2px_0px_#FF3AF2]">
            <span className="text-neon-pink">⚡</span> DEF BOT
          </Link>
        </div>

        <Card variant="dopamine" className="p-8 border-4 border-neon-pink bg-void/90 shadow-stacked-neon-cyan">
          <CardHeader className="p-0 mb-6">
            <CardTitle className="text-3xl font-black font-outfit uppercase tracking-wide text-white drop-shadow-[2px_2px_0px_#FF3AF2]">
              LOGIN ⚡
            </CardTitle>
            <CardDescription className="text-base font-bold text-neon-cyan font-outfit mt-2">
              Enter your email below to unlock full AI humanizing power!
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <form onSubmit={handleLogin}>
              <div className="flex flex-col gap-6">
                <div className="grid gap-2">
                  <Label htmlFor="email" className="font-outfit uppercase font-bold text-white tracking-wider text-sm">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12 bg-void/80 border-2 border-neon-purple text-white font-bold font-outfit rounded-xl focus:border-neon-pink focus:ring-neon-pink"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password" className="font-outfit uppercase font-bold text-white tracking-wider text-sm">
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 bg-void/80 border-2 border-neon-purple text-white font-bold font-outfit rounded-xl focus:border-neon-pink focus:ring-neon-pink"
                  />
                </div>
                {error && (
                  <p className="p-3 bg-void border-2 border-neon-orange text-neon-orange font-bold font-outfit rounded-xl text-sm uppercase">
                    ⚠️ {error}
                  </p>
                )}
                <Button variant="neon" type="submit" className="w-full h-14 text-lg font-black tracking-widest uppercase shadow-[4px_4px_0px_#0D0D1A]" disabled={isLoading}>
                  {isLoading ? 'Logging in... ⚡' : 'Login 🚀'}
                </Button>
              </div>
              <div className="mt-6 text-center text-base font-bold font-outfit text-white/80">
                Don&apos;t have an account?{' '}
                <Link
                  href="/auth/sign-up"
                  className="text-neon-yellow font-black uppercase tracking-wider hover:underline drop-shadow-[1px_1px_0px_#FF3AF2]"
                >
                  Sign up
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
