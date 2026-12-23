import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import Script from 'next/script';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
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
    // Google's Search favicon formats include PNG. Keep a stable URL for recrawls.
    icon: { url: '/favicon-192x192.png', type: 'image/png', sizes: '192x192' },
    apple: { url: '/apple-touch-icon.png', type: 'image/png', sizes: '180x180' },
  },
  openGraph: { type: 'website', siteName: 'FutureStack', locale: 'en', title: siteTitle, description: siteDescription, images: [socialImage] },
  twitter: { card: 'summary_large_image', title: siteTitle, description: siteDescription, images: [socialImage] },
};

export const viewport: Viewport = { themeColor: '#ffffff' };

// Cover the first paint while Next loads the intro. Fail open on a slow or missing script.
const prepareIntro = `(() => {
  if (location.pathname !== '/' || location.hash) return;
  if (!new URLSearchParams(location.search).has('intro')) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try { if (sessionStorage.getItem('fsIntro')) return; } catch { return; }
  }
  const cover = document.createElement('style');
  cover.id = 'fs-intro-cover';
  cover.textContent = 'html::before{content:"";position:fixed;inset:0;z-index:2147483647;background:#141413}';
  document.head.appendChild(cover);
  setTimeout(() => cover.remove(), 1800);
})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const intro = process.env.NEXT_PUBLIC_INTRO !== 'off';
  return (
    <html lang="en" id="top" data-scroll-behavior="smooth" className={`${instrument.variable} ${editorial.variable} ${plex.variable}`}>
      <head>
        {intro && <script dangerouslySetInnerHTML={{ __html: prepareIntro }} />}
      </head>
      <body>
        {intro && <Script src="/futurestack-intro.js" strategy="beforeInteractive" />}
        <SiteStructuredData />
        <a className="skip-link" href="#main">Skip to content</a>
        <SiteHeader />
        <main id="main" tabIndex={-1}>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
