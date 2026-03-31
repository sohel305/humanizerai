'use client'

import { useEffect } from 'react'

export default function Home() {
  useEffect(() => {
    window.location.href = '/humanizer.html'
  }, [])

  return (
    <div className="flex items-center justify-center min-h-screen">
      <p>Loading humanizer...</p>
    </div>
  )
}
