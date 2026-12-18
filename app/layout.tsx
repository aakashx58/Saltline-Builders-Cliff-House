import type {Metadata, Viewport} from 'next';
import {Inter_Tight} from 'next/font/google';
import './globals.css';

const interTight = Inter_Tight({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter-tight',
});

export const metadata: Metadata = {
  title: 'Saltline Builders — Cliff House',
  description:
    'Custom coastal homes built from first survey to final handover on the cliff edge.',
  openGraph: {
    title: 'Saltline Builders — Cliff House',
    description:
      'Custom coastal homes built from first survey to final handover on the cliff edge.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Saltline Builders — Cliff House',
    description:
      'Custom coastal homes built from first survey to final handover on the cliff edge.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={interTight.variable}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
