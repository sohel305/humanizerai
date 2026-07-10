'use client'

import { useEffect } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export default function Page() {
  useEffect(() => {
    const timer = setTimeout(() => {
      window.location.assign('/humanizer.html')
    }, 1500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10 bg-[#0B0F1A] text-[#F1EFE8]">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <Card className="bg-[#11162A] border-[#2C2C2A] text-[#F1EFE8]">
            <CardHeader>
              <CardTitle className="text-2xl text-[#CECBF6]">
                Account Registered! ⚡
              </CardTitle>
              <CardDescription className="text-[#888780]">No email confirmation needed</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-[#888780]">
                You&apos;ve successfully registered. Redirecting you to the DEF BOT tool immediately...
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
