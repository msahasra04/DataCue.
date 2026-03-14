import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'InsightAI | Conversational BI',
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
