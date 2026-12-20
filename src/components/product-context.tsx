import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  productContext,
  productContextHeadings,
  productRollout,
  type Product,
} from '@/data/catalog';
import './product-context.css';

export function ProductContext({ slug, afterOutcomes }: { slug: Product['slug']; afterOutcomes?: ReactNode }) {
  const { audience, outcomes } = productContext[slug];

  return <div className="product-context">
    <div className="product-context-summary">
      {outcomes.length > 0 && <section aria-labelledby="product-outcomes">
        <h2 id="product-outcomes">{productContextHeadings.outcomes}</h2>
        <ul>
          {outcomes.map(outcome => <li key={outcome}><Check size={17} aria-hidden="true" />{outcome}</li>)}
        </ul>
      </section>}
      {afterOutcomes}
      <section className="product-audience" aria-labelledby="product-audience">
        <h2 id="product-audience">{productContextHeadings.audience}</h2>
        <p>{audience}</p>
      </section>
    </div>
    <ProductRollout />
  </div>;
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
