import type { MetadataRoute } from 'next';
import { products, solutions } from '@/data/catalog';
import { siteOrigin } from '@/lib/seo';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  // Modification dates are omitted until they can be sourced from actual content changes.
  const paths = [
    '/', '/about/', '/products/', '/solutions/', '/careers/', '/contact/',
    ...products.map(product => `/products/${product.slug}/`),
    ...solutions.map(solution => `/solutions/${solution.slug}/`),
  ];
  return paths.map(path => ({ url: `${siteOrigin}${path}` }));
}
