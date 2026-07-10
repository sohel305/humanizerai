import React from 'react'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'AI Document Detector & PDF/DOCX Humanizer - Free AI Checker | DEF BOT',
  description: 'Instantly scan and detect AI-generated text in your PDF, DOCX, or TXT files. Check sentence-by-sentence AI probability and rewrite flagged sentences using our natural DeepSeek AI humanizer to bypass GPTZero and Turnitin.',
  keywords: [
    'AI document detector',
    'PDF humanizer',
    'DOCX AI detector',
    'bypass Turnitin PDF',
    'check AI percentage in Word document',
    'free essay AI detector',
    'humanize PDF document',
    'GPTZero document checker',
    'DEF BOT detector'
  ],
  openGraph: {
    title: 'AI Document Detector & PDF/DOCX Humanizer | DEF BOT',
    description: 'Instantly detect and humanize AI text in PDF and DOCX files before submitting. Free sentence-level scan.',
    url: 'https://humanizerai.vercel.app/detector',
    siteName: 'DEF BOT - Humanizer AI',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI Document Detector & PDF/DOCX Humanizer | DEF BOT',
    description: 'Find out if your PDF or DOCX is AI-generated before your prof does bestie 👀 Free AI detection & humanization.',
  },
  alternates: {
    canonical: 'https://humanizerai.vercel.app/detector',
  },
}

export default function DetectorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "DEF BOT - AI Document Detector & Humanizer",
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "Web",
    "url": "https://humanizerai.vercel.app/detector",
    "description": "Scan and detect AI-generated content inside PDF, DOCX, and TXT files with sentence-level breakdown, then humanize flagged sentences cleanly.",
    "offers": {
      "@type": "AggregateOffer",
      "lowPrice": "0",
      "highPrice": "149",
      "priceCurrency": "INR"
    }
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      {children}
    </>
  )
}
