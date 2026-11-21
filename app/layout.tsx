import type { Metadata } from 'next';
import { DM_Sans, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  title: 'Club Expense Tracker — Sistem Penjejak Bajet & Perbelanjaan Kelab',
  description:
    'Sistem Penjejak Bajet & Perbelanjaan Kelab untuk merekod pendapatan, perbelanjaan, dan memantau baki semasa kelab pelajar secara masa nyata.',
  openGraph: {
    title: 'Club Expense Tracker — Sistem Penjejak Bajet & Perbelanjaan Kelab',
    description:
      'Sistem Penjejak Bajet & Perbelanjaan Kelab untuk merekod pendapatan, perbelanjaan, dan memantau baki semasa kelab pelajar.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Club Expense Tracker',
    description: 'Sistem Penjejak Bajet & Perbelanjaan Kelab.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ms"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
