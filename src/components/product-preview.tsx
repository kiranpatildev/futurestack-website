'use client';

import { ArrowUpRight, Info, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { type ComponentType, useEffect, useRef, useState } from 'react';
import { demoControls, inquiryHref, productDemoDisclaimer, walkthrough, type Product } from '@/data/catalog';

type Demo = ComponentType<{ expanded: boolean; toolbar?: HTMLDivElement | null }>;
const demos = {
  'mis-analytics': () => import('./mis-demo').then(module => module.MisDemo),
  'digital-evaluation': () => import('./evaluation-demo').then(module => module.EvaluationDemo),
  'intelligent-school': () => import('./demos/school').then(module => module.default),
  'student-performance-ai': () => import('./demos/performance').then(module => module.default),
  'ai-assessment': () => import('./demos/assessment').then(module => module.default),
  'ai-student-tutor': () => import('./demos/tutor').then(module => module.default),
} satisfies Record<Product['slug'], () => Promise<Demo>>;

type ProductPreviewProps = {
  slug: Product['slug'];
  expanded?: boolean;
  eager?: boolean;
  showWalkthrough?: boolean;
};

export function ProductPreview({ slug, expanded = false, eager = false, showWalkthrough = true }: ProductPreviewProps) {
  const frame = useRef<HTMLDivElement>(null);
  const [toolbar, setToolbar] = useState<HTMLDivElement | null>(null);
  const [Demo, setDemo] = useState<Demo>();
  const [failed, setFailed] = useState(false);
  const [resetCount, setResetCount] = useState(0);

  useEffect(() => {
    if (Demo || failed || !frame.current) return;
    const root = document.documentElement;
    let near = eager;
    let stopped = false;
    let requested = false;
    function activate() {
      if (stopped || requested || !near || root.matches('.intro-starting, .intro-playing, .mis-intro-pending, .mis-intro-playing:not(.mis-intro-ready)')) return;
      requested = true;
      viewport?.disconnect();
      intro.disconnect();
      demos[slug]().then(component => {
        if (!stopped) setDemo(() => component);
      }, () => {
        if (!stopped) setFailed(true);
      });
    }
    const viewport = eager ? undefined : new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      activate();
    }, { rootMargin: '160px 0px' });
    const intro = new MutationObserver(activate);
    viewport?.observe(frame.current);
    intro.observe(root, { attributes: true, attributeFilter: ['class'] });
    activate();
    return () => {
      stopped = true;
      viewport?.disconnect();
      intro.disconnect();
    };
  }, [Demo, eager, failed, slug]);

  return <div className="product-demo">
    <figure className="product-demo-figure">
      <figcaption>
        <Info size={16} aria-hidden="true" />
        <span>{productDemoDisclaimer}</span>
      </figcaption>
      <div className="product-demo-tools">
        <p>{demoControls.hints[slug]}</p>
        <div className="product-demo-actions">
          {slug === 'mis-analytics' && <div className="product-demo-control-slot" ref={setToolbar} />}
          <button className="product-demo-reset" type="button" disabled={!Demo} onClick={() => setResetCount(count => count + 1)}>
            <RotateCcw size={14} aria-hidden="true" /> {demoControls.reset}
          </button>
        </div>
        <span className="sr-only" role="status" aria-atomic="true">
          {resetCount > 0 && demoControls.announcements[resetCount % 2]}
        </span>
      </div>
      <div className="product-demo-mount" ref={frame} data-product={slug} data-expanded={expanded}>
        {Demo && <Demo key={resetCount} expanded={expanded} toolbar={toolbar} />}
        {!Demo && !failed && <div className="demo-placeholder" aria-hidden="true"><span /><span /><span /></div>}
        {failed && <div className="demo-placeholder" role="status">The interactive demo couldn’t load. <button type="button" className="text-link" onClick={() => window.location.reload()}>Reload this page</button></div>}
      </div>
    </figure>
    {showWalkthrough && <div className="product-walkthrough">
      <div>
        <h3>{walkthrough.prompt}</h3>
        <p>{walkthrough.supportingLine}</p>
      </div>
      <Link className="button button-primary" href={inquiryHref(slug, true)} prefetch={false}>
        {walkthrough.label} <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </div>}
  </div>;
}
