import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { DetailPage } from '@/components/detail-page';
import { products } from '@/data/catalog';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return products.filter(({ slug }) => slug !== 'mis-analytics' && slug !== 'digital-evaluation').map(({ slug }) => ({ slug }));
}

async function getProduct({ params }: Props) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();
  return product;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug, name, description } = await getProduct(props);
  return pageMetadata(`/products/${slug}/`, name, description);
}

export default async function ProductPage(props: Props) {
  return <DetailPage kind="product" item={await getProduct(props)} />;
}
