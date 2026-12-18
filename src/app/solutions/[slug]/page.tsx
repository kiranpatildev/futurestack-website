import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { DetailPage } from '@/components/detail-page';
import { solutions } from '@/data/catalog';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return solutions.map(({ slug }) => ({ slug }));
}

async function getSolution({ params }: Props) {
  const { slug } = await params;
  const solution = solutions.find((item) => item.slug === slug);
  if (!solution) notFound();
  return solution;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug, name, description } = await getSolution(props);
  return pageMetadata(`/solutions/${slug}/`, name, description);
}

export default async function SolutionPage(props: Props) {
  return <DetailPage kind="solution" item={await getSolution(props)} />;
}
