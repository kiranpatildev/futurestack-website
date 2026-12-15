import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';
import {
  productContext,
  productContextHeadings,
  productPrivacyLink,
  productRollout,
  productTrustDescription,
  productTrustTopics,
  type Product,
} from '@/data/catalog';
import './product-context.css';

export function ProductContext({ slug }: { slug: Product['slug'] }) {
  const { audience, outcomes } = productContext[slug];

  return <div className="product-context">
    <div className="product-context-summary">
      <section aria-labelledby="product-outcomes">
        <h2 id="product-outcomes">{productContextHeadings.outcomes}</h2>
        <ul>
          {outcomes.map(outcome => <li key={outcome}><Check size={17} aria-hidden="true" />{outcome}</li>)}
        </ul>
      </section>
      <section className="product-audience" aria-labelledby="product-audience">
        <h2 id="product-audience">{productContextHeadings.audience}</h2>
        <p>{audience}</p>
      </section>
    </div>
    <ProductTrust slug={slug} />
    <ProductRollout />
  </div>;
}

function ProductTrust({ slug }: { slug: Product['slug'] }) {
  return <section className="product-trust" aria-labelledby="product-trust">
    <h2 id="product-trust">{productContextHeadings.trust}</h2>
    <dl>
      {productTrustTopics.map(topic => <div key={topic.id}>
        <dt>{topic.label}</dt>
        <dd>
          <p>{productTrustDescription(topic, slug)}</p>
          {topic.id === 'privacy' && (
            <Link className="text-link" href={productPrivacyLink.href} prefetch={false}>
              {productPrivacyLink.label} <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          )}
        </dd>
      </div>)}
    </dl>
  </section>;
}

function ProductRollout() {
  return <section className="product-rollout" aria-labelledby="product-rollout">
    <h2 id="product-rollout">{productContextHeadings.rollout}</h2>
    <ol>
      {productRollout.map(step => <li key={step.title}>
        <h3>{step.title}</h3>
        <p>{step.description}</p>
      </li>)}
    </ol>
  </section>;
}
