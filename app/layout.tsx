import type { Metadata } from 'next'
import { Funnel_Display } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const _funnelDisplay = Funnel_Display({ 
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-funnel",
});

export const metadata: Metadata = {
  title: 'PHOTOBOOTH — Premium Cinematic Experience',
  description: 'A premium cinematic photobooth experience with auto 4-shot capture',
  generator: 'v0.app',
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`bg-[#213B2A] ${_funnelDisplay.variable}`}>
      <body className="font-sans antialiased bg-background">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
