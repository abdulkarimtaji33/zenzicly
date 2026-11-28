import type { Metadata, Viewport } from 'next';
import { Fraunces, Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import Shell from '@/components/Shell';

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', axes: ['opsz', 'SOFT'], style: ['normal', 'italic'], display: 'swap' });
const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.PUBLIC_URL || 'https://zenzicly.com'),
  title: { default: 'Zenzicly: your sky, your stone, your study', template: '%s | Zenzicly' },
  description: 'A living observatory for the occult sciences: a free Vedic birth chart, certified gemstones matched to your sky, and courses in astrology, numerology, tarot, palmistry and vastu.',
  openGraph: { title: 'Zenzicly', description: 'Your sky, your stone, your study.', type: 'website', siteName: 'Zenzicly' },
};
export const viewport: Viewport = { themeColor: '#05060b', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${fraunces.variable} ${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
