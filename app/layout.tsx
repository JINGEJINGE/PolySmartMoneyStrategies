import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Polymarket Trader Analyzer',
  description: 'Analyze top Polymarket traders - discover trading patterns, strategies, and potential edge',
  keywords: ['Polymarket', 'trading', 'analysis', 'prediction markets', 'crypto'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
