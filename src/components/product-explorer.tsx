'use client';

import { ArrowDown, ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { type KeyboardEvent, useId, useRef, useState } from 'react';
import { products, productHref, type Product } from '@/data/catalog';
import { ProductPreview } from './product-preview';

type ExplorerProps = {
  placement?: 'page' | 'menu';
  initialProduct?: Product['slug'];
  onNavigate?: () => void;
};

export function ProductExplorer({ placement = 'page', initialProduct, onNavigate }: ExplorerProps) {
  const [selected, setSelected] = useState(() => Math.max(0, products.findIndex((item) => item.slug === initialProduct)));
  const [activated, setActivated] = useState(false);
  const base = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const product = products[selected];
  const inMenu = placement === 'menu';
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
    <div className={`explorer${inMenu ? ' explorer-menu' : ''}`}>
      <div className="explorer-selector">
        {inMenu && <label className="explorer-mobile-picker">
          <span>Preview a product</span>
          <span className="explorer-mobile-select">
            <select value={selected} onChange={(event) => select(Number(event.target.value))}>
              {products.map((item, index) => <option key={item.slug} value={index}>{item.name}</option>)}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </span>
        </label>}
        <div role="tablist" aria-label="Explore education products" aria-orientation="vertical" className="product-tabs">
          {products.map((item, index) => (
            <button type="button" key={item.slug} role="tab" id={tabId(index)} aria-controls={panelId(index)}
              aria-selected={index === selected} tabIndex={index === selected ? 0 : -1}
              ref={(element) => { buttons.current[index] = element; }} onClick={() => select(index)} onKeyDown={(event) => handleKeys(event, index)}>
              <span>{item.name}</span><ArrowRight className="tab-arrow" size={18} aria-hidden="true" />
            </button>
          ))}
        </div>
        {inMenu && <Link className="explorer-catalogue-link" href="/products/" prefetch={false} onClick={onNavigate}>
          View all products <ArrowUpRight size={14} aria-hidden="true" />
        </Link>}
      </div>
      <div className="explorer-panels">
        {products.map((item, index) => <div key={item.slug} role="tabpanel" id={panelId(index)} aria-labelledby={tabId(index)} hidden={selected !== index}>
          {index === selected && <div className="explorer-content">
            {inMenu ? <>
              <p className="explorer-description">{product.description}</p>
              <div className="explorer-menu-viewport" tabIndex={0} role="region" aria-label={`${product.name} interactive preview`}>
                <ProductPreview slug={product.slug} eager />
              </div>
              <div className="explorer-menu-actions">
                <Link className="button button-primary" href={productHref(product.slug)} prefetch={false} onClick={onNavigate}>
                  Open {product.name} <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                <span className="explorer-scroll-hint"><ArrowDown size={13} aria-hidden="true" /> Scroll preview</span>
              </div>
            </> : <>
              <div className="explorer-header">
                <p className="explorer-description">{product.description}</p>
                <Link className="button button-primary" aria-label={`Explore product: ${product.name}`} href={productHref(product.slug)} prefetch={false}>Explore product <ArrowUpRight size={16} aria-hidden="true" /></Link>
              </div>
              <figure className="explorer-figure"><ProductPreview slug={product.slug} eager={activated} /><figcaption>Conceptual preview with sample data</figcaption></figure>
            </>}
          </div>}
        </div>)}
      </div>
    </div>
  );
}
