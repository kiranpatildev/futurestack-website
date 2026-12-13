'use client';

import { type ComponentType, useEffect, useRef, useState } from 'react';
import type { Product } from '@/data/catalog';

type Demo = ComponentType<{ expanded: boolean }>;
const demos = {
  'mis-analytics': () => import('./mis-demo').then(module => module.MisDemo),
  'digital-evaluation': () => import('./evaluation-demo').then(module => module.EvaluationDemo),
  'intelligent-school': () => import('./demos/school').then(module => module.default),
  'student-performance-ai': () => import('./demos/performance').then(module => module.default),
  'ai-assessment': () => import('./demos/assessment').then(module => module.default),
  'ai-student-tutor': () => import('./demos/tutor').then(module => module.default),
} satisfies Record<Product['slug'], () => Promise<Demo>>;

export function ProductPreview({ slug, expanded = false, eager = false }: { slug: Product['slug']; expanded?: boolean; eager?: boolean }) {
  const frame = useRef<HTMLDivElement>(null);
  const [Demo, setDemo] = useState<Demo>();
  const [failed, setFailed] = useState(false);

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

  return <div className="product-demo-mount" ref={frame} data-product={slug} data-expanded={expanded}>
    {Demo && <Demo expanded={expanded} />}
    {!Demo && !failed && <div className="demo-placeholder" aria-hidden="true"><span /><span /><span /></div>}
    {failed && <div className="demo-placeholder" role="status">The interactive demo couldn’t load. <button type="button" className="text-link" onClick={() => window.location.reload()}>Reload this page</button></div>}
  </div>;
}
