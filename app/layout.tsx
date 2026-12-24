import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Orbitron, Rajdhani } from 'next/font/google'
import './globals.css'

const orbitron = Orbitron({
  subsets: ['latin'],
  weight: ['500', '700', '800', '900'],
  variable: '--font-orbitron',
})

const rajdhani = Rajdhani({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-rajdhani',
})

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "SAGVANIX'27 — National Hackathon | CMR Technical Campus",
  description:
    "SAGVANIX'27 — a 24-hour National Hackathon by the Department of ECE, CMR Technical Campus. January 29–30, 2027.",
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', sizes: '32x32', type: 'image/png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', sizes: '32x32', type: 'image/png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: "SAGVANIX'27 — National Hackathon | CMR Technical Campus",
    description:
      "A 24-hour National Hackathon by the Department of ECE, CMR Technical Campus. January 29–30, 2027.",
    type: 'website',
    images: [{ url: '/sagvanix-title.webp', width: 1640, height: 318, alt: "SAGVANIX'27" }],
  },
  twitter: {
    card: 'summary_large_image',
    title: "SAGVANIX'27 — National Hackathon | CMR Technical Campus",
    description:
      "A 24-hour National Hackathon by the Department of ECE, CMR Technical Campus. January 29–30, 2027.",
    images: ['/sagvanix-title.webp'],
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#ffffff',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`bg-void ${orbitron.variable} ${rajdhani.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased font-body">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
