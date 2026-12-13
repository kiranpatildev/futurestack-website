import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Eyebrow } from '@/components/editorial';
import { CatalogIcon } from '@/components/icons';
import { ContactBand } from '@/components/site-footer';
import { products, productHref } from '@/data/catalog';

export const metadata: Metadata = { title: 'Education Products', description: 'Explore six FutureStack products for institution management, evaluation, school operations, learning insights, assessment and tutoring.' };

export default function ProductsPage() {
  return <>
    <section className="interior-hero"><div className="shell"><Eyebrow>Education products</Eyebrow><h1>One ecosystem.<br /><em>Six ways in.</em></h1><p>Explore tools for running an institution, assessing learning and supporting students along the way.</p></div></section>
    <section id="explorer" className="section-pad" aria-label="Product catalogue"><div className="shell">
      <ul className="product-catalogue">
        {products.map((item) => <li key={item.slug}>
          <Link href={productHref(item.slug)} prefetch={false}>
            <span className="catalogue-icon"><CatalogIcon name={item.icon} size={23} /></span>
            <h2>{item.name}</h2><p>{item.description}</p><ArrowUpRight size={19} aria-hidden="true" />
          </Link>
        </li>)}
      </ul>
    </div></section>
    <ContactBand />
  </>;
}
