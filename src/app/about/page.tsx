import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { BrandMark } from '@/components/brand';
import { Eyebrow, Principles } from '@/components/editorial';
import { ContactBand } from '@/components/site-footer';

export const metadata: Metadata = { title: 'About FutureStack', description: 'Learn about FutureStack, a technology company building education products and custom software and AI across industries.' };

export default function AboutPage() {
  return <>
    <section className="detail-hero"><div className="shell detail-top">
      <div><Eyebrow>About FutureStack</Eyebrow><h1>A technology company <em>first.</em></h1><p>Education is our first major product ecosystem. We also build custom software and AI solutions across industries.</p>
        <div className="actions"><Link className="button button-outline" href="/products/">Explore products <ArrowUpRight size={17} aria-hidden="true" /></Link><Link className="button button-outline" href="/solutions/">Explore solutions <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
      </div>
      <div className="detail-emblem" aria-hidden="true"><BrandMark /></div>
    </div></section>
    <Principles showLink={false} />
    <ContactBand />
  </>;
}
