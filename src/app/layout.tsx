import type { Metadata } from 'next';
import { JetBrains_Mono, Outfit, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-outfit',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SeatVault – Verified AI Subscription Slot Marketplace',
  description:
    'Global escrow-protected marketplace to buy, sell, or gift unused AI tool subscription slots with automated credential rotation, verified badges, messaging, price alerts, and analytics.',
  openGraph: {
    type: 'website',
    siteName: 'SeatVault',
    title: 'SeatVault – Verified AI Subscription Slot Marketplace',
    description:
      'Buy, sell, or gift unused Claude, ChatGPT, Midjourney, and Cursor subscription slots worldwide with automated escrow, credential rotation, price alerts, and live analytics.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SeatVault – Verified AI Subscription Slot Marketplace',
    description:
      'Buy, sell, or gift unused AI tool subscription slots globally with automated escrow and credential rotation.',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'SeatVault',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'All',
  description:
    'Global escrow-protected marketplace to buy, sell, or gift unused AI tool subscription slots with automated credential rotation, verified identity badges, messaging, price tracking alerts, and community forums.',
  offers: {
    '@type': 'AggregateOffer',
    lowPrice: '0',
    highPrice: '120',
    priceCurrency: 'USD',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${outfit.variable} ${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-[#F7F9FC] text-slate-900 dark:bg-[#080B12] dark:text-slate-100 antialiased selection:bg-[#0052FF]/25 selection:text-[#6095FF]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
