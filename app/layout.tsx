import type { Metadata, Viewport } from 'next'
import { Outfit, DM_Sans, Bangers } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const outfit = Outfit({ subsets: ["latin"], variable: "--font-heading", weight: ["700", "800", "900"] });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-sans", weight: ["400", "500", "700"] });
const bangers = Bangers({ subsets: ["latin"], variable: "--font-display", weight: ["400"] });

export const metadata: Metadata = {
  title: 'DEF BOT - AI Writing Assistant for Content Creators',
  description: 'DEF BOT-generated content, paraphrase text, fix grammar, and optimize copy with our advanced AI writing tools. Free tier includes 900 words/month.',
  keywords: 'AI writing assistant, humanize content, paraphrase tool, grammar checker, content optimization',
  generator: 'v0.app',
  openGraph: {
    title: 'DEF BOT - AI Writing Assistant',
    description: 'Transform your writing with advanced AI tools. Humanize content, improve clarity, and optimize for engagement.',
    type: 'website',
  },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0D0D1A' },
    { media: '(prefers-color-scheme: dark)', color: '#0D0D1A' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${dmSans.variable} ${outfit.variable} ${bangers.variable} font-sans antialiased bg-[#0D0D1A] text-white min-h-screen relative overflow-x-hidden`}>
        {/* Global Maximalism Background Pattern Layers */}
        <div className="fixed inset-0 pattern-dots pointer-events-none z-0 opacity-15" aria-hidden="true" />
        <div className="fixed inset-0 pattern-stripes pointer-events-none z-0 opacity-10" aria-hidden="true" />
        <div className="relative z-10">
          {children}
        </div>
        <Analytics />
      </body>
    </html>
  )
}

