import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { introStartupScript } from '@/components/intro/startup';
import { SiteStructuredData } from '@/components/structured-data';
import { siteOrigin, siteTitle, siteDescription, socialImage } from '@/lib/seo';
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

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: { default: siteTitle, template: '%s | FutureStack' },
  description: siteDescription,
  applicationName: 'FutureStack',
  icons: {
    // Use a dedicated URL for the original SVG so Chrome refreshes old tab icons.
    icon: { url: '/icon.svg?tab', type: 'image/svg+xml', sizes: 'any' },
    apple: { url: '/apple-touch-icon.png', type: 'image/png', sizes: '180x180' },
  },
  openGraph: { type: 'website', siteName: 'FutureStack', locale: 'en', title: siteTitle, description: siteDescription, images: [socialImage] },
  twitter: { card: 'summary_large_image', title: siteTitle, description: siteDescription, images: [socialImage] },
};

export const viewport: Viewport = { themeColor: '#ffffff' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const introEnabled = process.env.NEXT_PUBLIC_INTRO !== 'off';
  return (
    <html lang="en" id="top" className={`${instrument.variable} ${editorial.variable} ${plex.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introStartupScript(introEnabled) }} />
      </head>
      <body>
        <SiteStructuredData />
        <a className="skip-link" href="#main">Skip to content</a>
        <SiteHeader />
        <main id="main" tabIndex={-1}>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
