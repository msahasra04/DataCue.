import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'DataCue | Cue your data. Discover insights',
  description: 'Ask your data. Get instant dashboards.',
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
