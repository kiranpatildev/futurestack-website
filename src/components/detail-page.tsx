import Link from 'next/link';
import { ArrowDown, ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import { type Product, type Solution, inquiryHref } from '@/data/catalog';
import { Eyebrow } from './editorial';
import { CatalogIcon } from './icons';
import { ProductPreview } from './product-preview';
import { ContactBand } from './site-footer';

type DetailProps = { kind: 'product'; item: Product } | { kind: 'solution'; item: Solution };

export function DetailPage({ kind, item }: DetailProps) {
  const product = kind === 'product';
  const featuredPreview = kind === 'product' &&
    (item.slug === 'mis-analytics' || item.slug === 'digital-evaluation') ? item.slug : null;
  const previewId = featuredPreview === 'mis-analytics' ? 'mis-preview' : 'evaluation-preview';
  return <>
    <section className={`detail-hero ${product ? '' : 'enterprise-accent'}`}>
      <div className="shell">
        <Link className="back-link" href={product ? '/products/' : '/solutions/'}><ArrowLeft size={16} aria-hidden="true" /> {product ? 'Education products' : 'Enterprise solutions'}</Link>
        <div className="detail-top">
          <div><Eyebrow>{item.name}</Eyebrow><h1>{item.headline}</h1><p>{item.description}</p>
            <div className="actions">
              {featuredPreview && <a className="button button-primary" href={`#${previewId}`}>Try the interactive demo <ArrowDown size={16} aria-hidden="true" /></a>}
              <Link className={`button ${featuredPreview ? 'button-outline' : 'button-primary'}`} href={inquiryHref(item.slug, product)}>{product ? 'Request a demo' : 'Discuss your project'} <ArrowUpRight size={18} aria-hidden="true" /></Link>
            </div>
          </div>
          <div className="detail-emblem" aria-hidden="true"><CatalogIcon name={item.icon} size={98} /></div>
        </div>
      </div>
    </section>
    {featuredPreview && (
      <section id={previewId} className={`section-pad ${featuredPreview === 'mis-analytics' ? 'mis-product-preview' : 'evaluation-product-preview'}`} aria-labelledby={`${previewId}-heading`}>
        <div className="shell">
          <div className="mis-product-heading">
            <h2 className="section-title" id={`${previewId}-heading`}>{featuredPreview === 'mis-analytics' ? 'Explore the MIS' : 'From answer sheet to results'}</h2>
            <p className="section-description">{featuredPreview === 'mis-analytics' ? 'See how eight roles work across the same institution.' : 'Open a scanned answer booklet, award marks and follow the same script through moderation.'}</p>
          </div>
          <ProductPreview slug={featuredPreview} />
        </div>
      </section>
    )}
    <section className="paper section-pad">
      <div className="shell detail-body">
        <div><Eyebrow>{product ? 'Product scope' : 'Service scope'}</Eyebrow><h2 className="section-title">{product ? 'What it covers.' : 'What we build.'}</h2></div>
        <div><ul className="capability-list">{item.capabilities.map((capability) => <li key={capability}><Check size={20} aria-hidden="true" />{capability}</li>)}</ul>
          {product && <p className="availability">Contact us to confirm availability.</p>}
        </div>
        {kind === 'product' && !featuredPreview && <figure className="detail-preview"><ProductPreview slug={item.slug} /><figcaption>Conceptual product preview using sample data.</figcaption></figure>}
      </div>
    </section>
    <ContactBand />
  </>;
}
