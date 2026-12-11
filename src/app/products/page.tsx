import type { Metadata } from 'next';
import { Eyebrow } from '@/components/editorial';
import { ProductExplorer } from '@/components/product-explorer';
import { ContactBand } from '@/components/site-footer';

export const metadata: Metadata = { title: 'Education Products', description: 'Explore six FutureStack products for institution management, evaluation, school operations, learning insights, assessment and tutoring.' };

export default function ProductsPage() {
  return <>
    <section className="interior-hero"><div className="shell"><Eyebrow>Education products</Eyebrow><h1>One ecosystem.<br /><em>Six ways in.</em></h1><p>Explore tools for running an institution, assessing learning and supporting students along the way.</p></div></section>
    <section id="explorer" className="section-pad product-section" aria-label="Product explorer"><div className="shell"><ProductExplorer /></div></section>
    <ContactBand />
  </>;
}
