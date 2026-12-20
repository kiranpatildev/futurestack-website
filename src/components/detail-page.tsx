import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import { type Product, type Solution, inquiryHref } from '@/data/catalog';
import { Eyebrow } from './editorial';
import { CatalogIcon } from './icons';
import { ProductContext } from './product-context';
import { ProductPreview } from './product-preview';
import { ContactBand } from './site-footer';
import { BreadcrumbStructuredData } from './structured-data';

type DetailProps = { kind: 'product'; item: Product; hero?: ReactNode; afterOutcomes?: ReactNode } | { kind: 'solution'; item: Solution; hero?: never; afterOutcomes?: never };

const demos = {
  'mis-analytics': ['mis-preview', 'Explore the MIS', 'See how eight roles work across the same institution.'],
  'digital-evaluation': ['evaluation-preview', 'From answer sheet to results', 'Open a scanned answer booklet, award marks and follow the same script through moderation.'],
  'intelligent-school': ['school-preview', 'One student. Four perspectives.', 'Record attendance as a teacher, then see what the school, family and student see.'],
  'student-performance-ai': ['performance-preview', 'Follow the evidence.', 'Trace a learning gap back to the student’s work, then test an illustrative intervention.'],
  'ai-assessment': ['assessment-preview', 'From blueprint to faculty review.', 'Build a sample paper, inspect its coverage and try reviewing a suggested mark.'],
  'ai-student-tutor': ['tutor-preview', 'Take the next step yourself.', 'Balance an equation, ask for a hint and practice with feedback that responds to your answer.'],
} as const satisfies Record<Product['slug'], readonly [string, string, string]>;

export function DetailPage({ kind, item, hero, afterOutcomes }: DetailProps) {
  const product = kind === 'product';
  const demo = kind === 'product' ? demos[item.slug] : null;
  const isMis = kind === 'product' && item.slug === 'mis-analytics';
  return <>
    <BreadcrumbStructuredData items={[
      { name: product ? 'Education products' : 'Enterprise solutions', path: product ? '/products/' : '/solutions/' },
      { name: item.name, path: `/${product ? 'products' : 'solutions'}/${item.slug}/` },
    ]} />
    {hero ?? <section className={`detail-hero ${product ? 'product-hero' : 'enterprise-accent'}`}>
      <div className="shell">
        <Link className="back-link" href={product ? '/products/' : '/solutions/'}><ArrowLeft size={16} aria-hidden="true" /> {product ? 'Education products' : 'Enterprise solutions'}</Link>
        <div className="detail-top">
          <div><Eyebrow>{item.name}</Eyebrow><h1>{item.headline}</h1><p>{item.description}</p>
            <div className="actions">
              {demo
                ? <a className="text-link" href={`#${demo[0]}`}>Try the interactive demo <ArrowDown size={16} aria-hidden="true" /></a>
                : <Link className="button button-primary" href={inquiryHref(item.slug)}>Discuss your project <ArrowUpRight size={18} aria-hidden="true" /></Link>}
            </div>
          </div>
          <div className="detail-emblem" aria-hidden="true"><CatalogIcon name={item.icon} size={98} /></div>
        </div>
      </div>
    </section>}
    {kind === 'product' && demo && (
      <section id={demo[0]} className={`product-detail-section ${demo[0].replace('-preview', '-product-preview')}`}
        aria-labelledby={`${demo[0]}-heading`} tabIndex={isMis ? -1 : undefined}>
        <div className="shell">
          <div className="product-demo-heading">
            <h2 className="section-title" id={`${demo[0]}-heading`}>{demo[1]}</h2>
            <p className="section-description">{demo[2]}</p>
          </div>
          <ProductPreview key={item.slug} slug={item.slug} expanded eager={isMis} />
          <ProductContext slug={item.slug} afterOutcomes={afterOutcomes} />
        </div>
      </section>
    )}
    {!product && <><section className="paper section-pad">
      <div className="shell detail-body">
        <div><Eyebrow>Service scope</Eyebrow><h2 className="section-title">What we build.</h2></div>
        <ul className="capability-list">{item.capabilities.map((capability) => <li key={capability}><Check size={20} aria-hidden="true" />{capability}</li>)}</ul>
      </div>
    </section>
    <ContactBand /></>}
  </>;
}
