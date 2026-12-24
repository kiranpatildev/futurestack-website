'use client';

import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { CatalogIcon } from '@/components/icons';
import { ProductPreview } from '@/components/product-preview';
import type { Product } from '@/data/catalog';

type Item = Pick<Product, 'slug' | 'name' | 'icon'>;

export function ProductSwitcher({items, children}: {items: Item[]; children: ReactNode[]}) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    function readHash() {
      const index = items.findIndex(item => item.slug === location.hash.slice(1));
      setActive(index < 0 ? 0 : index);
    }
    readHash();
    window.addEventListener('hashchange', readHash);
    return () => window.removeEventListener('hashchange', readHash);
  }, [items]);

  function jump(index: number) {
    const next = (index + items.length) % items.length;
    setActive(next);
    const hash = '#' + items[next].slug;
    if (location.hash !== hash) history.pushState(null, '', hash);
  }

  return (
    <div className="shell product-stage" data-active={active}>
      {items.map(({slug}) => <span className="product-anchor" aria-hidden="true" key={slug} id={slug} />)}
      <nav className="scene-rail" aria-label="Choose a product demo">
        {items.map(({slug,name,icon}, i) =>
          <a key={slug} href={'#'+slug} onClick={event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            jump(i);
          }} aria-current={active===i ? 'true' : undefined}>
            <CatalogIcon name={icon} size={19}/>{name}
          </a>)}
        <button type="button" aria-label="Previous product" onClick={() => jump(active-1)}><ChevronLeft size={18}/></button>
        <label>
          <select aria-label="Select a product" value={items[active].slug} onChange={event => jump(event.target.selectedIndex)}>
            {items.map(({slug,name}) => <option key={slug} value={slug}>{name}</option>)}
          </select>
          <ChevronDown size={16} />
        </label>
        <button type="button" aria-label="Next product" onClick={() => jump(active+1)}><ChevronRight size={18}/></button>
      </nav>
      {items.map(({slug, name}, i) =>
        <div className="product-deck" key={slug} hidden={i!==active}>
          <div className="chapter-copy">{children[i]}</div>
          <section className="chapter-demo" aria-label={name + ' interactive demo'}>
            <ProductPreview slug={slug} showWalkthrough={false} />
          </section>
        </div>)}
    </div>
  );
}
