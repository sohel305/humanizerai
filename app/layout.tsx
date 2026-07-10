import type { Metadata, Viewport } from 'next'
import { Space_Grotesk, Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-heading", weight: ["500", "600", "700"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-sans", weight: ["400", "500"] });

export const metadata: Metadata = {
  title: 'DEF BOT — Make AI Text Sound Human',
  description: 'Free AI text humanizer. Bypass GPTZero, Turnitin, Originality.ai instantly. 4 free uses every 30 hours, no account needed. Powered by NVIDIA DeepSeek.',
  keywords: 'AI text humanizer, bypass GPTZero, bypass Turnitin, free AI humanizer, AI detection remover, make AI text sound human',
  metadataBase: new URL('https://humanizerai.vercel.app'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'DEF BOT — Make AI Text Sound Human',
    description: 'Bypass GPTZero and Turnitin free. No login. 270 words per use. 4 uses every 30 hours.',
    url: 'https://humanizerai.vercel.app',
    siteName: 'DEF BOT',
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
    { media: '(prefers-color-scheme: light)', color: '#0B0F1A' },
    { media: '(prefers-color-scheme: dark)', color: '#0B0F1A' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-sans antialiased bg-[#0B0F1A] text-[#F1EFE8] min-h-screen relative overflow-x-hidden`}>
        {/* Global Dark Kinetic Glassmorphism Ambient Glow */}
        <div 
          className="fixed inset-0 pointer-events-none z-0 overflow-hidden" 
          aria-hidden="true" 
        >
          <div className="absolute top-[-10%] left-[20%] w-[550px] h-[550px] rounded-full bg-[#7F77DD]/15 blur-[140px]" />
          <div className="absolute bottom-[-10%] right-[15%] w-[650px] h-[650px] rounded-full bg-[#378ADD]/12 blur-[160px]" />
          <div className="absolute top-[45%] right-[-5%] w-[450px] h-[450px] rounded-full bg-[#00F5D4]/10 blur-[130px]" />
        </div>
        <div className="relative z-10">
          {children}
        </div>
        <Analytics />
      </body>
    </html>
  )
}
