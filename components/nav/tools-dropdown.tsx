'use client'

import React, { useState } from 'react'
import Link from 'next/link'

export default function ToolsDropdown() {
  const [open, setOpen] = useState(false)

  return (
    <div
      className="relative group inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <span
        onClick={() => setOpen(!open)}
        className="cursor-pointer py-2 px-1 flex items-center gap-1 hover:text-[#F1EFE8] transition-colors select-none"
      >
        Tools
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="mt-0.5">
          <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>

      {open && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-60 bg-[#11162A] border border-[#2C2C2A] rounded-xl p-2 shadow-2xl z-50 animate-in fade-in slide-in-from-top-1 duration-150">
          <Link
            href="/humanizer.html"
            className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#1D2440] transition-colors border-b border-[#2C2C2A]/50 last:border-b-0"
            onClick={() => setOpen(false)}
          >
            <span className="text-xl w-9 h-9 flex items-center justify-center bg-[#1D2440] rounded-lg shrink-0">✍️</span>
            <div>
              <div className="text-xs font-semibold text-[#F1EFE8] font-heading">GhostWriter</div>
              <div className="text-[11px] text-[#888780]">Make AI text sound human</div>
            </div>
          </Link>

          <Link
            href="/detector"
            className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#1D2440] transition-colors border-b border-[#2C2C2A]/50 last:border-b-0"
            onClick={() => setOpen(false)}
          >
            <span className="text-xl w-9 h-9 flex items-center justify-center bg-[#1D2440] rounded-lg shrink-0">🔍</span>
            <div>
              <div className="text-xs font-semibold text-[#F1EFE8] font-heading">RadarX</div>
              <div className="text-[11px] text-[#888780]">Detect AI-written content</div>
            </div>
          </Link>

          <Link
            href="/humanizer.html?mode=tone"
            className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#1D2440] transition-colors border-b border-[#2C2C2A]/50 last:border-b-0"
            onClick={() => setOpen(false)}
          >
            <span className="text-xl w-9 h-9 flex items-center justify-center bg-[#1D2440] rounded-lg shrink-0">🎨</span>
            <div>
              <div className="text-xs font-semibold text-[#F1EFE8] font-heading">VibeShift</div>
              <div className="text-[11px] text-[#888780]">Change your writing tone</div>
            </div>
          </Link>

          <Link
            href="/humanizer.html?mode=grammar"
            className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#1D2440] transition-colors border-b border-[#2C2C2A]/50 last:border-b-0"
            onClick={() => setOpen(false)}
          >
            <span className="text-xl w-9 h-9 flex items-center justify-center bg-[#1D2440] rounded-lg shrink-0">✅</span>
            <div>
              <div className="text-xs font-semibold text-[#F1EFE8] font-heading">CleanSlate</div>
              <div className="text-[11px] text-[#888780]">Fix grammar and errors</div>
            </div>
          </Link>

          <Link
            href="/humanizer.html?mode=paraphrase"
            className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#1D2440] transition-colors"
            onClick={() => setOpen(false)}
          >
            <span className="text-xl w-9 h-9 flex items-center justify-center bg-[#1D2440] rounded-lg shrink-0">🔄</span>
            <div>
              <div className="text-xs font-semibold text-[#F1EFE8] font-heading">EchoRephrase</div>
              <div className="text-[11px] text-[#888780]">Reword your content</div>
            </div>
          </Link>
        </div>
      )}
    </div>
  )
}
