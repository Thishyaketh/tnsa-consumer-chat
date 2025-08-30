import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import 'katex/dist/katex.min.css'
import { AuthProvider } from '@/contexts/AuthContext'
import { MobileProvider } from '@/contexts/MobileContext'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
  weight: ['300', '400', '500', '600', '700']
})

export const metadata: Metadata = {
  title: 'GensChat',
  description: "Chat with India's own LLMs NGen",
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <meta name="theme-color" content="#FFFFFF" />
      </head>
      <body className={`${inter.variable} font-sans antialiased bg-[var(--background)] text-[var(--text-primary)]`} suppressHydrationWarning>
        <AuthProvider>
          <MobileProvider>
            {children}
          </MobileProvider>
        </AuthProvider>
      </body>
    </html>
  )
}