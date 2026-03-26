'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowLeft, Copy, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'

export default function SettingsClient({
  userId,
  email,
}: {
  userId: string
  email: string | undefined
}) {
  const [apiKey, setApiKey] = useState('')
  const [showApiKey, setShowApiKey] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const supabase = createClient()
  const { toast } = useToast()

  const handleGenerateApiKey = async () => {
    setIsGenerating(true)
    try {
      // Generate a simple API key (in production, use cryptographic methods)
      const newKey = `sk_${userId.substring(0, 8)}_${Math.random().toString(36).substring(2, 15)}`
      setApiKey(newKey)

      // Store in database
      const { error } = await supabase.from('api_keys').insert({
        user_id: userId,
        key: newKey,
        name: `API Key - ${new Date().toLocaleDateString()}`,
      })

      if (error) throw error

      toast({
        title: 'Success',
        description: 'API key generated successfully.',
      })
    } catch (error) {
      console.error('Error generating API key:', error)
      toast({
        title: 'Error',
        description: 'Failed to generate API key.',
        variant: 'destructive',
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleCopyApiKey = () => {
    navigator.clipboard.writeText(apiKey)
    toast({
      title: 'Copied!',
      description: 'API key copied to clipboard.',
    })
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 sticky top-0 z-50 bg-background/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="flex items-center gap-2">
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <div className="w-20" />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Account Settings */}
        <Card className="p-6">
          <h2 className="text-xl font-bold text-foreground mb-6">Account Settings</h2>

          <div className="space-y-6">
            <div>
              <Label className="text-sm font-semibold text-foreground mb-2 block">
                Email Address
              </Label>
              <div className="flex items-center gap-3">
                <Input
                  type="email"
                  value={email || ''}
                  disabled
                  className="bg-muted/50"
                />
                <span className="text-xs text-muted-foreground">Verified</span>
              </div>
            </div>

            <div>
              <Label className="text-sm font-semibold text-foreground mb-2 block">
                User ID
              </Label>
              <Input
                type="text"
                value={userId}
                disabled
                className="bg-muted/50 font-mono text-xs"
              />
            </div>
          </div>
        </Card>

        {/* API Key Management */}
        <Card className="p-6">
          <h2 className="text-xl font-bold text-foreground mb-6">API Access</h2>

          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Generate an API key to access TextHumanizer features programmatically.
            </p>

            {apiKey ? (
              <div className="space-y-3">
                <div>
                  <Label className="text-sm font-semibold text-foreground mb-2 block">
                    Your API Key
                  </Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type={showApiKey ? 'text' : 'password'}
                      value={apiKey}
                      disabled
                      className="bg-muted/50 font-mono text-sm"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCopyApiKey}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowApiKey(!showApiKey)}
                >
                  {showApiKey ? 'Hide' : 'Show'} Key
                </Button>
              </div>
            ) : (
              <Button onClick={handleGenerateApiKey} disabled={isGenerating}>
                {isGenerating && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                Generate API Key
              </Button>
            )}
          </div>
        </Card>

        {/* Danger Zone */}
        <Card className="p-6 border-red-200 bg-red-50">
          <h2 className="text-xl font-bold text-red-900 mb-6">Danger Zone</h2>

          <div className="space-y-4">
            <p className="text-sm text-red-800">
              Logout from your account. You can login again anytime.
            </p>
            <Button
              variant="destructive"
              onClick={handleLogout}
            >
              Logout
            </Button>
          </div>
        </Card>
      </main>
    </div>
  )
}
