import { siteDescription, siteOrigin } from '@/lib/seo';

function StructuredData({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export function SiteStructuredData() {
  return <StructuredData data={{
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization', '@id': `${siteOrigin}/#organization`,
        name: 'FutureStack', legalName: 'FutureStack LLP', url: `${siteOrigin}/`,
        logo: `${siteOrigin}/futurestack-icon-black.svg`, description: siteDescription,
      },
      {
        '@type': 'WebSite', '@id': `${siteOrigin}/#website`,
        name: 'FutureStack', url: `${siteOrigin}/`, inLanguage: 'en',
        publisher: { '@id': `${siteOrigin}/#organization` },
      },
    ],
  }} />;
}

export function BreadcrumbStructuredData({ items }: { items: { name: string; path: string }[] }) {
  return <StructuredData data={{
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...items].map((item, index) => ({
      '@type': 'ListItem', position: index + 1, name: item.name, item: `${siteOrigin}${item.path}`,
    })),
  }} />;
}
