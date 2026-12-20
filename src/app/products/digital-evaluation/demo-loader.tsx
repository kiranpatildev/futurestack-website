'use client';

import dynamic from 'next/dynamic';
import { startTransition, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

// A failed chunk on a weak connection should leave the sample and the page readable.
const InteractiveDesk = dynamic<{ pending: PendingInput; children: ReactNode }>(() =>
  import('./interactive-desk').catch(() => function OfflineDesk({ children }: { children: ReactNode }) {
    return <>
      <p role="status">Interactive controls couldn’t load. Showing the sample script.</p>
      <div inert>{children}</div>
    </>;
  })
);

export type PendingInput = { focus?: number; clicks: number[] };

// Keep the server frame in place during download, including on a slow first tap.
export function DemoLoader({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const pending = useRef<PendingInput>({ clicks: [] });
  const [near, setNear] = useState(false);
  function activate() {
    startTransition(() => setNear(true));
  }
  useEffect(() => {
    if (near || !frame.current) return;
    if (!('IntersectionObserver' in window)) return activate();
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) activate();
    }, { rootMargin: '200px 0px' });
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, [near]);

  function remember(target: EventTarget, click = false) {
    if (!(target instanceof Element)) return;
    const button = target.closest('button');
    const poster = button?.closest('[data-poster]');
    if (!poster || !button) return;
    const index = Array.from(poster.querySelectorAll('button')).indexOf(button);
    pending.current.focus = index;
    if (click) pending.current.clicks.push(index);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    activate();
    if (!(event.target instanceof HTMLButtonElement)) return;
    const list = event.target.closest('[role="tablist"]');
    if (!list) return;
    const tabs = Array.from(list.querySelectorAll('button'));
    const last = tabs.length - 1;
    const index = tabs.indexOf(event.target);
    let target;
    switch (event.key) {
      case 'Home': target = 0; break;
      case 'End': target = last; break;
      case 'ArrowRight': target = index === last ? 0 : index + 1; break;
      case 'ArrowLeft': target = index === 0 ? last : index - 1; break;
      default: return;
    }
    event.preventDefault();
    tabs[target].focus({ preventScroll: true });
    tabs[target].click();
  }

  return <div ref={frame} onPointerDown={activate} onKeyDown={onKeyDown}
    onFocus={event => { remember(event.target); activate(); }}
    onBlur={() => { pending.current.focus = undefined; }}
    onClick={event => { remember(event.target, true); activate(); }}>
    {near ? <InteractiveDesk pending={pending.current}>{children}</InteractiveDesk> : children}
  </div>;
}
