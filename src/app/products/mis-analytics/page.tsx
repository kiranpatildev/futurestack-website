import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DetailPage } from '@/components/detail-page';
import { MisIntro } from '@/components/intro/mis-intro';
import { products } from '@/data/catalog';

const product = products.find(({ slug }) => slug === 'mis-analytics');

export const metadata: Metadata = { title: product?.name, description: product?.description };

export default function MisAnalyticsPage() {
  if (!product) notFound();
  return <DetailPage kind="product" item={product} hero={<MisIntro />} />;
}
