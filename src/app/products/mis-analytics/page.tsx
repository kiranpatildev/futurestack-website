import { pageMetadata } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { DetailPage } from '@/components/detail-page';
import { MisIntro } from '@/components/intro/mis-intro';
import { products } from '@/data/catalog';

const product = products.find(({ slug }) => slug === 'mis-analytics');

export const metadata = pageMetadata('/products/mis-analytics/', product?.name ?? 'MIS & Analytics', product?.description ?? 'Explore FutureStack MIS and institution analytics.');

export default function MisAnalyticsPage() {
  if (!product) notFound();
  return <DetailPage kind="product" item={product} hero={<MisIntro />} />;
}
