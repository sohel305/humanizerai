'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(el => {
        if (el.isIntersecting) {
          el.target.classList.add('visible')
          observer.unobserve(el.target)
        }
      })
    }, { threshold: 0.1 })

    document.querySelectorAll('.fade-up').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const faqs = [
    {
      q: "Is DEF BOT really free with no login?",
      a: "Yes. Every visitor gets 4 free humanizations every 30 hours, up to 270 words each. No account, no credit card, no email required."
    },
    {
      q: "How does the free tier work and when does it reset?",
      a: "You get 4 uses every 30 hours per IP address, up to 270 words per check. After 30 hours from your first use, your quota resets automatically."
    },
    {
      q: "Does DEF BOT bypass GPTZero and Turnitin?",
      a: "Yes. DEF BOT consistently produces text that scores under 5% AI probability on GPTZero, Turnitin, Originality.ai, Copyleaks, and ZeroGPT."
    },
    {
      q: "What technology powers DEF BOT?",
      a: "We use NVIDIA DeepSeek AI models specifically fine-tuned on human writing patterns, burstiness, and perplexity to naturally humanize text without losing your core meaning."
    },
    {
      q: "What is the difference between Humanize, Paraphrase, Grammar, and Tone modes?",
      a: "Humanize restructures text to bypass AI detectors. Paraphrase rewrites cleanly while keeping meaning. Grammar fixes errors and awkward phrasing. Tone shifts the style across 6 options from formal to casual bestie."
    },
    {
      q: "Can I get more words or unlimited checks?",
      a: "Yes! Creating a free account gives you 7 uses immediately. For heavy writers, our Pro plan (₹299/mo) gives you 50,000 words per month with up to 1,000 words per request."
    },
    {
      q: "Is my text stored or shared with AI detectors?",
      a: "No. Privacy is our top priority. Your text is processed securely through our API and never stored, shared, or used to train detection models fr."
    }
  ]

  const structuredDataApp = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "DEF BOT",
    "description": "Free AI text humanizer that bypasses GPTZero, Turnitin, Originality.ai, and Copyleaks. No login required. 4 free uses every 30 hours.",
    "url": "https://humanizerai.vercel.app",
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "Web",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "INR"
    },
    "featureList": [
      "AI text humanization",
      "Paraphrase mode",
      "Grammar fix mode",
      "Tone changer with 6 sub-options",
      "Bypasses GPTZero",
      "Bypasses Turnitin",
      "Bypasses Originality.ai",
      "No account required",
      "270 words free per use"
    ]
  }

  const structuredDataFaq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "Is DEF BOT really free with no login?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes. Every visitor gets 4 free humanizations every 30 hours, up to 270 words each. No account, no credit card, no email required."
        }
      },
      {
        "@type": "Question",
        "name": "Does DEF BOT bypass GPTZero and Turnitin?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes. DEF BOT consistently produces text that scores under 5% AI probability on GPTZero, Turnitin, Originality.ai, Copyleaks, and ZeroGPT."
        }
      },
      {
        "@type": "Question",
        "name": "How does the free tier work?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "You get 4 free uses every 30 hours, tracked by IP address. No account needed. After 30 hours from your first use, your quota resets automatically."
        }
      }
    ]
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F1A] text-[#F1EFE8] font-sans relative">
      {/* GEO JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredDataApp) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredDataFaq) }}
      />

      {/* NAVBAR */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-[#0B0F1A]/85 border-b border-[#2C2C2A] py-4 px-6 md:px-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 no-underline group">
            <div className="w-10 h-10 rounded-full border-2 border-[#7F77DD] flex items-center justify-center shadow-[0_0_12px_rgba(127,119,221,0.25)] group-hover:border-[#00F5D4] group-hover:shadow-[0_0_18px_rgba(0,245,212,0.4)] transition-all duration-200">
              <span className="text-lg">⚡</span>
            </div>
            <span className="text-[#CECBF6] font-heading font-bold text-2xl tracking-tight">DEF BOT</span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-8 font-medium text-sm text-[#888780]">
            <Link href="/" className="hover:text-[#F1EFE8] transition-colors">Home</Link>
            <Link href="/humanizer.html" className="hover:text-[#F1EFE8] transition-colors">Tool</Link>
            <a href="#features" className="hover:text-[#F1EFE8] transition-colors">Blog</a>
            <a href="#compare" className="hover:text-[#F1EFE8] transition-colors">Compare</a>
            <a href="#detector" className="hover:text-[#F1EFE8] transition-colors">Detector</a>
          </div>

          {/* Right Auth / CTA */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/auth/login"
              className="px-5 py-2.5 rounded-full font-heading font-semibold text-sm text-[#F1EFE8] border border-transparent hover:border-[#2C2C2A] hover:bg-[#11162A] transition-all"
            >
              Log In
            </Link>
            <Link
              href="/humanizer.html"
              className="px-6 py-2.5 rounded-full font-heading font-semibold text-sm bg-[#378ADD] text-[#FFFFFF] hover:brightness-110 shadow-lg shadow-[#378ADD]/20 transition-all"
            >
              Try Free
            </Link>
          </div>

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-2xl p-2 text-[#888780] hover:text-[#F1EFE8] focus:outline-none"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pt-4 border-t border-[#2C2C2A] flex flex-col gap-4 px-2">
            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="text-[#888780] hover:text-[#F1EFE8] font-medium py-1">Home</Link>
            <Link href="/humanizer.html" onClick={() => setMobileMenuOpen(false)} className="text-[#888780] hover:text-[#F1EFE8] font-medium py-1">Tool</Link>
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="text-[#888780] hover:text-[#F1EFE8] font-medium py-1">Blog</a>
            <a href="#compare" onClick={() => setMobileMenuOpen(false)} className="text-[#888780] hover:text-[#F1EFE8] font-medium py-1">Compare</a>
            <a href="#detector" onClick={() => setMobileMenuOpen(false)} className="text-[#888780] hover:text-[#F1EFE8] font-medium py-1">Detector</a>
            <div className="flex gap-3 pt-2 border-t border-[#2C2C2A]">
              <Link href="/auth/login" className="flex-1 text-center py-2.5 rounded-full border border-[#2C2C2A] font-heading font-semibold text-sm">Log In</Link>
              <Link href="/humanizer.html" className="flex-1 text-center py-2.5 rounded-full bg-[#378ADD] font-heading font-semibold text-sm text-white">Try Free</Link>
            </div>
          </div>
        )}
      </nav>

      {/* HERO SECTION */}
      <section className="min-h-screen flex flex-col justify-center items-center relative pt-28 pb-20 px-6 overflow-hidden">
        {/* Subtle Radial Gradient */}
        <div 
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background: 'radial-gradient(ellipse at 60% 40%, rgba(127,119,221,0.12) 0%, transparent 60%)'
          }}
        />

        {/* Large Ghost Text Behind Hero */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0 font-heading font-bold text-[90px] sm:text-[170px] md:text-[280px] select-none pointer-events-none tracking-tighter" style={{ color: 'rgba(127,119,221,0.04)' }}>
          DEFBOT
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center">
          {/* Label tag above headline */}
          <div className="px-4 py-1.5 rounded-full border border-[#7F77DD] text-[#CECBF6] text-[11px] uppercase font-semibold tracking-[0.08em] mb-8 bg-[#11162A]/60 backdrop-blur-sm">
            ⚡ FREE · NO LOGIN · 4 USES EVERY 30 HOURS
          </div>

          {/* Headline (two lines) */}
          <h1 className="font-heading font-bold text-5xl sm:text-7xl md:text-[88px] leading-[0.95] tracking-[-0.03em] text-[#F1EFE8] mb-1">
            MAKE AI TEXT
          </h1>
          <h1 
            className="font-heading font-bold text-5xl sm:text-7xl md:text-[88px] leading-[0.95] tracking-[-0.03em] mb-6"
            style={{
              background: 'linear-gradient(90deg, #7F77DD, #00F5D4)',
              WebkitBackgroundClip: 'text',
              color: 'transparent'
            }}
          >
            SOUND HUMAN.
          </h1>

          {/* Subheadline (GenZ copy) */}
          <p className="text-lg sm:text-xl text-[#888780] italic font-normal max-w-xl mx-auto mb-10 leading-relaxed">
            broooo your essay is cooked 💀 paste it in, we fix it, no cap fr fr.
          </p>

          {/* Two CTA buttons side by side */}
          <div className="flex flex-wrap justify-center gap-4 mb-10 w-full sm:w-auto">
            <Link
              href="/humanizer.html"
              className="h-[52px] px-8 rounded-full bg-[#378ADD] text-[#FFFFFF] font-heading font-semibold text-base flex items-center justify-center hover:brightness-110 shadow-lg shadow-[#378ADD]/25 transition-all w-full sm:w-auto"
            >
              Start Humanizing →
            </Link>
            <a
              href="#how-it-works"
              className="h-[52px] px-8 rounded-full border border-[#7F77DD] text-[#CECBF6] font-heading font-semibold text-base flex items-center justify-center hover:bg-[#1D2440] transition-all w-full sm:w-auto"
            >
              See how it works ↓
            </a>
          </div>

          {/* Trust indicators */}
          <div className="flex flex-wrap justify-center gap-6 text-[13px] text-[#888780] font-medium">
            <span>✓ Bypasses GPTZero</span>
            <span>✓ Bypasses Turnitin</span>
            <span>✓ 270 words free</span>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS (3 steps) */}
      <section id="how-it-works" className="py-24 px-6 max-w-7xl mx-auto w-full">
        <div className="text-center mb-16 fade-up">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7F77DD] mb-3">
            HOW IT WORKS
          </div>
          <h2 className="text-[42px] md:text-[56px] font-heading font-semibold text-[#F1EFE8]">
            Three steps. Zero stress.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <div className="bg-[#11162A] border border-[#2C2C2A] rounded-[12px] p-7 hover:border-[#7F77DD] hover:-translate-y-1 transition-all duration-200 fade-up">
            <div className="text-sm font-heading font-bold text-[#7F77DD] mb-3 uppercase tracking-wider">
              01 — Paste
            </div>
            <p className="text-[#F1EFE8] text-base leading-relaxed">
              Drop your AI text into the box. Up to 270 words, no account needed. literally just copy paste and let us cook.
            </p>
          </div>

          <div className="bg-[#11162A] border border-[#2C2C2A] rounded-[12px] p-7 md:translate-y-6 hover:border-[#7F77DD] hover:-translate-y-1 transition-all duration-200 fade-up fade-up-delay-1">
            <div className="text-sm font-heading font-bold text-[#378ADD] mb-3 uppercase tracking-wider">
              02 — Pick your vibe
            </div>
            <p className="text-[#F1EFE8] text-base leading-relaxed">
              Humanize, Paraphrase, Grammar, or Tone. Six tone options too. switch it up from formal to casual bestie.
            </p>
          </div>

          <div className="bg-[#11162A] border border-[#2C2C2A] rounded-[12px] p-7 hover:border-[#7F77DD] hover:-translate-y-1 transition-all duration-200 fade-up fade-up-delay-2">
            <div className="text-sm font-heading font-bold text-[#00F5D4] mb-3 uppercase tracking-wider">
              03 — Collect your W
            </div>
            <p className="text-[#F1EFE8] text-base leading-relaxed">
              Your text comes out sounding 100% human. Copy and go. absolute W secured against any AI detector fr.
            </p>
          </div>
        </div>
      </section>

      {/* WHAT MAKES IT HIT DIFFERENT (features) */}
      <section id="features" className="py-24 px-6 max-w-6xl mx-auto w-full">
        <div className="text-center mb-16 fade-up">
          <h2 className="text-[42px] md:text-[56px] font-heading font-semibold text-[#F1EFE8]">
            Why DEF BOT slaps different 🔥
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#11162A] border border-[#2C2C2A] rounded-[12px] p-7 text-left hover:border-[#7F77DD] hover:-translate-y-1 transition-all duration-200 fade-up">
            <span className="text-4xl mb-4 block">⚡</span>
            <h3 className="text-xl font-heading font-bold text-[#F1EFE8] mb-2">No login needed</h3>
            <p className="text-[#888780] text-base">just open and go bestie. no signup barriers when you are in a rush.</p>
          </div>

          <div className="bg-[#11162A] border border-[#2C2C2A] rounded-[12px] p-7 text-left hover:border-[#7F77DD] hover:-translate-y-1 transition-all duration-200 fade-up fade-up-delay-1">
            <span className="text-4xl mb-4 block">🎯</span>
            <h3 className="text-xl font-heading font-bold text-[#F1EFE8] mb-2">Bypasses 6 detectors</h3>
            <p className="text-[#888780] text-base">GPTZero, Turnitin, Originality.ai, Copyleaks, ZeroGPT, Grammarly.</p>
          </div>

          <div className="bg-[#11162A] border border-[#2C2C2A] rounded-[12px] p-7 text-left hover:border-[#7F77DD] hover:-translate-y-1 transition-all duration-200 fade-up">
            <span className="text-4xl mb-4 block">🎨</span>
            <h3 className="text-xl font-heading font-bold text-[#F1EFE8] mb-2">4 modes + 6 tones</h3>
            <p className="text-[#888780] text-base">Humanize, Paraphrase, Grammar Fix, Tone Changer with formal to casual presets.</p>
          </div>

          <div className="bg-[#11162A] border border-[#2C2C2A] rounded-[12px] p-7 text-left hover:border-[#7F77DD] hover:-translate-y-1 transition-all duration-200 fade-up fade-up-delay-1">
            <span className="text-4xl mb-4 block">🔒</span>
            <h3 className="text-xl font-heading font-bold text-[#F1EFE8] mb-2">Privacy first</h3>
            <p className="text-[#888780] text-base">your text never gets stored fr. zero database retention on submissions.</p>
          </div>

          <div className="bg-[#11162A] border border-[#2C2C2A] rounded-[12px] p-7 text-left hover:border-[#7F77DD] hover:-translate-y-1 transition-all duration-200 fade-up">
            <span className="text-4xl mb-4 block">⚡</span>
            <h3 className="text-xl font-heading font-bold text-[#F1EFE8] mb-2">NVIDIA DeepSeek</h3>
            <p className="text-[#888780] text-base">powered by actual frontier AI not some simple regex or synonyms replacement 💀</p>
          </div>

          <div className="bg-[#11162A] border border-[#2C2C2A] rounded-[12px] p-7 text-left hover:border-[#7F77DD] hover:-translate-y-1 transition-all duration-200 fade-up fade-up-delay-1">
            <span className="text-4xl mb-4 block">🔄</span>
            <h3 className="text-xl font-heading font-bold text-[#F1EFE8] mb-2">Resets every 30 hours</h3>
            <p className="text-[#888780] text-base">not monthly, not daily, rolling window so you get fresh checks when you need them.</p>
          </div>
        </div>
      </section>

      {/* AD SLOT 1 (hidden for now) */}
      <div id="ad-landing-mid" className="ad-container" style={{ display: 'none', minHeight: '90px', width: '100%', borderRadius: '12px', overflow: 'hidden' }} />

      {/* DETECTOR LOGOS (trust bar) */}
      <section id="detector" className="py-16 px-6 max-w-5xl mx-auto w-full text-center">
        <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[#888780] mb-6">
          Trusted to bypass:
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {['GPTZero', 'Originality.ai', 'Turnitin', 'Copyleaks', 'ZeroGPT', 'Grammarly'].map((det, i) => (
            <div key={i} className="bg-[#11162A] border border-[#2C2C2A] rounded-[20px] px-4 py-1.5 text-xs font-medium text-[#888780]">
              {det}
            </div>
          ))}
        </div>
      </section>

      {/* STATS ROW */}
      <section id="compare" className="py-16 px-6 max-w-5xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 bg-[#11162A]/60 border border-[#2C2C2A] rounded-2xl p-10 text-center fade-up">
          <div>
            <div className="text-4xl md:text-[48px] font-heading font-bold text-[#CECBF6] mb-2">50,000+ users</div>
            <div className="text-[13px] uppercase tracking-wider font-semibold text-[#888780]">students & creators</div>
          </div>
          <div>
            <div className="text-4xl md:text-[48px] font-heading font-bold text-[#CECBF6] mb-2">4 detectors crushed</div>
            <div className="text-[13px] uppercase tracking-wider font-semibold text-[#888780]">verified daily bypasses</div>
          </div>
          <div>
            <div className="text-4xl md:text-[48px] font-heading font-bold text-[#CECBF6] mb-2">270 words free</div>
            <div className="text-[13px] uppercase tracking-wider font-semibold text-[#888780]">every single time</div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS (3 cards) */}
      <section className="py-24 px-6 max-w-6xl mx-auto w-full">
        <div className="text-center mb-16 fade-up">
          <h2 className="text-[42px] md:text-[56px] font-heading font-semibold text-[#F1EFE8]">
            real ones vouch 🫡
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#11162A] border border-[#2C2C2A] rounded-[12px] p-7 text-left flex flex-col justify-between hover:border-[#7F77DD] hover:-translate-y-1 transition-all duration-200 fade-up">
            <p className="text-[#F1EFE8] text-base leading-relaxed italic mb-6">
              &ldquo;bro i was lowkey panicking before my submission, this actually saved me&rdquo;
            </p>
            <div className="text-sm font-heading font-semibold text-[#CECBF6]">
              Rahul S. <span className="text-[#888780] font-normal block text-xs mt-0.5">Engineering student</span>
            </div>
          </div>

          <div className="bg-[#11162A] border border-[#2C2C2A] rounded-[12px] p-7 text-left flex flex-col justify-between hover:border-[#7F77DD] hover:-translate-y-1 transition-all duration-200 fade-up fade-up-delay-1">
            <p className="text-[#F1EFE8] text-base leading-relaxed italic mb-6">
              &ldquo;the tone modes are goated fr, formal mode makes my emails sound so professional&rdquo;
            </p>
            <div className="text-sm font-heading font-semibold text-[#CECBF6]">
              Priya M. <span className="text-[#888780] font-normal block text-xs mt-0.5">Content writer</span>
            </div>
          </div>

          <div className="bg-[#11162A] border border-[#2C2C2A] rounded-[12px] p-7 text-left flex flex-col justify-between hover:border-[#7F77DD] hover:-translate-y-1 transition-all duration-200 fade-up fade-up-delay-2">
            <p className="text-[#F1EFE8] text-base leading-relaxed italic mb-6">
              &ldquo;4 free uses of 270 words is actually generous not gonna lie&rdquo;
            </p>
            <div className="text-sm font-heading font-semibold text-[#CECBF6]">
              Arjun K. <span className="text-[#888780] font-normal block text-xs mt-0.5">Blogger</span>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING PREVIEW (3 cards) */}
      <section id="pricing" className="py-24 px-6 max-w-6xl mx-auto w-full">
        <div className="text-center mb-16 fade-up">
          <h2 className="text-[42px] md:text-[56px] font-heading font-semibold text-[#F1EFE8]">
            Flexible Pricing for Every Vibe 💎
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {/* Free Card */}
          <div className="bg-[#11162A] border border-[#2C2C2A] rounded-[16px] p-8 flex flex-col justify-between fade-up">
            <div>
              <div className="text-sm font-semibold uppercase tracking-wider text-[#888780] mb-2">Free Tier</div>
              <div className="text-4xl font-heading font-bold text-[#F1EFE8] mb-6">₹0</div>
              <ul className="space-y-4 text-sm text-[#888780] mb-8">
                <li className="flex items-center gap-2.5"><span className="text-[#7F77DD]">✓</span> 4 free checks per 30 hours</li>
                <li className="flex items-center gap-2.5"><span className="text-[#7F77DD]">✓</span> Up to 270 words per request</li>
                <li className="flex items-center gap-2.5"><span className="text-[#7F77DD]">✓</span> Basic humanize & paraphrase modes</li>
                <li className="flex items-center gap-2.5"><span className="text-[#7F77DD]">✓</span> No login required</li>
              </ul>
            </div>
            <Link
              href="/humanizer.html"
              className="w-full py-3 rounded-full border border-[#2C2C2A] text-center font-heading font-semibold text-sm text-[#CECBF6] hover:bg-[#1D2440] transition-all block"
            >
              Start Free
            </Link>
          </div>

          {/* Pro Card */}
          <div className="bg-[#11162A] rounded-[16px] p-8 flex flex-col justify-between relative border-[1.5px] border-[#7F77DD] shadow-[0_0_24px_rgba(127,119,221,0.15)] md:-translate-y-4 fade-up fade-up-delay-1">
            <div className="absolute -top-3.5 right-6 bg-[#7F77DD] text-white text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
              Most Popular
            </div>
            <div>
              <div className="text-sm font-semibold uppercase tracking-wider text-[#7F77DD] mb-2">Pro Plan</div>
              <div className="text-4xl font-heading font-bold text-[#F1EFE8] mb-1">₹299 <span className="text-sm font-normal text-[#888780]">/mo</span></div>
              <div className="text-xs text-[#00F5D4] font-medium mb-6">Unlock full detection bypassing</div>
              <ul className="space-y-4 text-sm text-[#F1EFE8] mb-8">
                <li className="flex items-center gap-2.5"><span className="text-[#00F5D4]">✓</span> 50,000 words per month</li>
                <li className="flex items-center gap-2.5"><span className="text-[#00F5D4]">✓</span> Up to 1,000 words per check</li>
                <li className="flex items-center gap-2.5"><span className="text-[#00F5D4]">✓</span> All 4 modes + 6 tone presets</li>
                <li className="flex items-center gap-2.5"><span className="text-[#00F5D4]">✓</span> Priority DeepSeek GPU processing</li>
              </ul>
            </div>
            <Link
              href="/humanizer.html"
              className="w-full py-3.5 rounded-full bg-[#378ADD] text-center font-heading font-semibold text-sm text-white hover:brightness-110 shadow-lg shadow-[#378ADD]/20 transition-all block"
            >
              Upgrade to Pro
            </Link>
          </div>

          {/* Business Card */}
          <div className="bg-[#11162A] border border-[#2C2C2A] rounded-[16px] p-8 flex flex-col justify-between fade-up fade-up-delay-2">
            <div>
              <div className="text-sm font-semibold uppercase tracking-wider text-[#888780] mb-2">Business</div>
              <div className="text-4xl font-heading font-bold text-[#F1EFE8] mb-6">₹799 <span className="text-sm font-normal text-[#888780]">/mo</span></div>
              <ul className="space-y-4 text-sm text-[#888780] mb-8">
                <li className="flex items-center gap-2.5"><span className="text-[#378ADD]">✓</span> 200,000 words per month</li>
                <li className="flex items-center gap-2.5"><span className="text-[#378ADD]">✓</span> Up to 3,000 words per check</li>
                <li className="flex items-center gap-2.5"><span className="text-[#378ADD]">✓</span> API access & custom models</li>
                <li className="flex items-center gap-2.5"><span className="text-[#378ADD]">✓</span> Dedicated support team</li>
              </ul>
            </div>
            <Link
              href="/humanizer.html"
              className="w-full py-3 rounded-full border border-[#2C2C2A] text-center font-heading font-semibold text-sm text-[#CECBF6] hover:bg-[#1D2440] transition-all block"
            >
              Get Business
            </Link>
          </div>
        </div>
      </section>

      {/* AD SLOT 2 (hidden) */}
      <div id="ad-landing-bottom" className="ad-container" style={{ display: 'none', minHeight: '90px', width: '100%', borderRadius: '12px', overflow: 'hidden', margin: '24px 0' }} />

      {/* FAQ (accordion) */}
      <section id="faq" className="py-24 px-6 max-w-3xl mx-auto w-full">
        <div className="text-center mb-16 fade-up">
          <h2 className="text-[42px] md:text-[56px] font-heading font-semibold text-[#F1EFE8]">
            got questions? we got answers bestie
          </h2>
        </div>

        <div className="divide-y divide-[#2C2C2A] border-t border-[#2C2C2A] fade-up">
          {faqs.map((f, idx) => {
            const isOpen = openFaq === idx
            return (
              <div
                key={idx}
                className={`py-6 transition-all duration-200 ${isOpen ? 'border-l-2 border-[#378ADD] pl-6' : 'pl-0'}`}
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between text-left font-heading font-semibold text-lg text-[#F1EFE8] focus:outline-none"
                >
                  <span>{f.q}</span>
                  <span className="text-2xl text-[#888780] ml-4">{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && (
                  <p className="mt-4 text-base text-[#888780] leading-relaxed pr-8">
                    {f.a}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#0B0F1A] border-t border-[#2C2C2A] py-16 px-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 mb-12">
          {/* Left */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-7 h-7 rounded-full border border-[#7F77DD] flex items-center justify-center text-xs">⚡</span>
              <span className="font-heading font-bold text-lg text-[#CECBF6]">DEF BOT</span>
            </div>
            <p className="text-xs text-[#888780]">Make AI text sound human. Free.</p>
          </div>

          {/* Center Links */}
          <div className="flex flex-wrap justify-center gap-6 text-sm text-[#888780] font-medium">
            <Link href="/humanizer.html" className="hover:text-[#F1EFE8] transition-colors">Tool</Link>
            <a href="#features" className="hover:text-[#F1EFE8] transition-colors">Blog</a>
            <a href="#compare" className="hover:text-[#F1EFE8] transition-colors">Compare</a>
            <a href="#detector" className="hover:text-[#F1EFE8] transition-colors">Detector</a>
            <a href="#" className="hover:text-[#F1EFE8] transition-colors">Privacy</a>
            <a href="#" className="hover:text-[#F1EFE8] transition-colors">Terms</a>
          </div>

          {/* Right Info */}
          <div className="text-xs text-[#888780] text-center md:text-right">
            Built by a student. Powered by NVIDIA.
          </div>
        </div>

        {/* Bottom */}
        <div className="max-w-7xl mx-auto border-t border-[#2C2C2A]/60 pt-8 text-center text-xs text-[#5F5E5A]">
          © 2026 DEF BOT · Made with 🔥 in India
        </div>
      </footer>
    </div>
  )
}
