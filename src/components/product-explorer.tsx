'use client';

import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { type KeyboardEvent, useId, useRef, useState } from 'react';
import { products, productHref } from '@/data/catalog';
import { ProductPreview } from './product-preview';

export function ProductExplorer() {
  const [selected, setSelected] = useState(0);
  const [activated, setActivated] = useState(false);
  const base = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const product = products[selected];
  const tabId = (index: number) => `${base}-tab-${index}`;
  const panelId = (index: number) => `${base}-panel-${index}`;

  function select(index: number) {
    setActivated(true);
    setSelected(index);
  }

  function handleKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = products.length - 1;
    let next: number;
    switch (event.key) {
      case 'ArrowDown': next = index === last ? 0 : index + 1; break;
      case 'ArrowUp': next = index === 0 ? last : index - 1; break;
      case 'Home': next = 0; break;
      case 'End': next = last; break;
      default: return;
    }
    event.preventDefault();
    select(next);
    buttons.current[next]?.focus();
  }

  return (
    <div className="explorer">
      <div role="tablist" aria-label="Explore education products" aria-orientation="vertical" className="product-tabs">
        {products.map((item, index) => (
          <button type="button" key={item.slug} role="tab" id={tabId(index)} aria-controls={panelId(index)}
            aria-selected={index === selected} tabIndex={index === selected ? 0 : -1}
            ref={(element) => { buttons.current[index] = element; }} onClick={() => select(index)} onKeyDown={(event) => handleKeys(event, index)}>
            <span>{item.name}</span><ArrowRight className="tab-arrow" size={18} aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="explorer-panels">
        {products.map((item, index) => <div key={item.slug} role="tabpanel" id={panelId(index)} aria-labelledby={tabId(index)} hidden={selected !== index}>
          {index === selected && <div className="explorer-content">
            <div className="explorer-header">
              <p className="explorer-description">{product.description}</p>
              <Link className="button button-primary" aria-label={`Explore product: ${product.name}`} href={productHref(product.slug)} prefetch={false}>Explore product <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
            <figure className="explorer-figure"><ProductPreview slug={product.slug} eager={activated} /><figcaption>Conceptual preview with sample data</figcaption></figure>
          </div>}
        </div>)}
      </div>
    </div>
  );
}
