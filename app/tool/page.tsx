'use client'

import { useEffect } from 'react'

export default function ToolPageRedirect() {
  useEffect(() => {
    window.location.replace('/humanizer.html')
  }, [])

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10 bg-[#0B0F1A] text-[#F1EFE8]">
      <p className="text-sm text-[#888780]">Loading DEF BOT tool...</p>
    </div>
  )
}
