import type { Metadata } from 'next';

export const siteOrigin = 'https://futurestack.tech';
export const siteTitle = 'FutureStack — Building technology for a world moving forward';
export const siteDescription = 'FutureStack builds education products, custom software and AI for how people learn, work and operate.';
export const socialImage = {
  url: '/images/futurestack-social.png',
  width: 1200,
  height: 630,
  alt: 'FutureStack — Education products, enterprise software and AI',
};

export function pageMetadata(path: string, title: string, description: string, index = true): Metadata {
  const fullTitle = path === '/' ? siteTitle : `${title} | FutureStack`;
  return {
    title: path === '/' ? { absolute: siteTitle } : title,
    description,
    alternates: { canonical: path },
    robots: { index, follow: true },
    openGraph: {
      type: 'website', siteName: 'FutureStack', locale: 'en',
      url: path, title: fullTitle, description, images: [socialImage],
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [socialImage] },
  };
}
