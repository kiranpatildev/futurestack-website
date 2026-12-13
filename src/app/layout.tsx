import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { BrandIntro } from '@/components/intro/brand-intro';
import { introStartupScript } from '@/components/intro/startup';
import './globals.css';

const instrument = localFont({ src: '../../node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2', weight: '400 700', variable: '--font-instrument', display: 'swap' });
const editorial = localFont({
  src: [
    { path: '../../node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2', weight: '200 900', style: 'normal' },
    { path: '../../node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-italic.woff2', weight: '200 900', style: 'italic' },
  ],
  variable: '--font-editorial', display: 'swap', adjustFontFallback: 'Times New Roman', preload: false,
});
const plex = localFont({ src: '../../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2', weight: '400', variable: '--font-plex', display: 'swap', preload: false });

const description = 'FutureStack builds education products, custom software and AI for how people learn, work and operate.';

export const metadata: Metadata = {
  title: { default: 'FutureStack — Building technology for a world moving forward', template: '%s | FutureStack' },
  description,
  applicationName: 'FutureStack',
  openGraph: { type: 'website', siteName: 'FutureStack', locale: 'en', title: 'FutureStack — Building technology for a world moving forward', description },
  twitter: { card: 'summary', title: 'FutureStack — Building technology for a world moving forward', description },
};

export const viewport: Viewport = { themeColor: '#ffffff' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const introEnabled = process.env.NEXT_PUBLIC_INTRO !== 'off';
  return (
    <html lang="en" id="top" className={`${instrument.variable} ${editorial.variable} ${plex.variable}`} suppressHydrationWarning={introEnabled}>
      <head>
        {introEnabled && <script dangerouslySetInnerHTML={{ __html: introStartupScript }} />}
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <SiteHeader />
        <main id="main" tabIndex={-1}>{children}</main>
        <SiteFooter />
        {introEnabled && <BrandIntro />}
      </body>
    </html>
  );
}
