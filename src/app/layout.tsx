import type { Metadata } from 'next';
import { Cormorant_Garamond, Quicksand } from 'next/font/google';
import { readConfig } from '@/lib/config';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const quicksand = Quicksand({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await readConfig();
  const fullName = `${cfg.titlePrefix} ${cfg.childName}`.trim();
  return {
    title: `${fullName}'s ${cfg.age}nd Birthday Invitation`,
    description: cfg.tagline,
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${quicksand.variable}`}>
      <body>{children}</body>
    </html>
  );
}
