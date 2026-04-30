import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';

import './globals.css';
import { Providers } from './providers';
import { SiteNav } from './_components/site-nav';
import { CursorDot } from './_components/cursor-dot';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
});
const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ProNad — The market-making layer Monad was built for',
  description:
    'A proprietary AMM and RFQ quoter for Monad — sitting under aggregators, settling on-chain via signed quotes. EVM, finally fast enough.',
  metadataBase: new URL('https://pronad.xyz'),
  openGraph: {
    title: 'ProNad — RFQ liquidity for Monad',
    description: 'EIP-712 signed quotes. Atomic on-chain settlement. ~14ms target latency.',
    url: '/',
    siteName: 'ProNad',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        <Providers>
          <CursorDot />
          <SiteNav />
          {children}
        </Providers>
      </body>
    </html>
  );
}
