import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Email Dashboard',
  description: 'Unified email dashboard for all your accounts',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
