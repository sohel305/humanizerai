'use client'

import { Button, type ButtonProps } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { getDemoSession } from '@/app/actions/demo-auth'

export function DemoButton({ size = 'md', ...props }: ButtonProps & { size?: 'sm' | 'md' | 'lg' }) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const handleDemoAccess = async () => {
    setIsLoading(true)
    try {
      const result = await getDemoSession()
      if (result.success) {
        router.push('/dashboard')
      } else {
        console.error('Demo access failed:', result.error)
      }
    } catch (error) {
      console.error('Error accessing demo:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button
      size={size}
      onClick={handleDemoAccess}
      disabled={isLoading}
      className="px-6 sm:px-8 py-4 sm:py-6 text-base sm:text-lg"
      {...props}
    >
      {isLoading ? 'Loading...' : 'Try Free Demo'}
    </Button>
  )
}
