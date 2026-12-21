'use client';

import { type ReactNode, useRef, useState } from 'react';

type StackProps = {
  views: { title: string; content: ReactNode }[];
  previous: ReactNode;
  next: ReactNode;
  action: ReactNode;
};

// The server supplies every card and icon. Only their positions change here.
export function ViewStack({ views, previous, next, action }: StackProps) {
  const count = views.length;
  const middle = Math.floor(count / 2);
  const [{ active, from }, setView] = useState({ active: middle, from: -1 });
  const stage = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  function shift(delta: number) {
    setView(({ active }) => ({ active: (active + delta + count) % count, from: active }));
  }

  function slot(index: number, centre: number) {
    return (index - centre + count + middle) % count - middle;
  }

  return <div className="iv-stage" role="group" aria-label="Views of the institution"
    ref={stage} tabIndex={0} data-enter={from === -1}
    onKeyDown={event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      shift(event.key === 'ArrowRight' ? 1 : -1);
    }}
    onPointerDown={event => {
      swiped.current = false;
      start.current = event.isPrimary ? { x: event.clientX, y: event.clientY } : null;
    }}
    onPointerCancel={() => { start.current = null; }}
    onPointerUp={event => {
      if (!start.current) return;
      const dx = event.clientX - start.current.x;
      const dy = event.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      swiped.current = true;
      shift(dx < 0 ? 1 : -1);
    }}
    onClickCapture={event => {
      if (swiped.current && event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
      }
    }}>
    <span className="iv-sample">Sample data</span>
    <span className="sr-only" aria-live="polite" aria-atomic="true">{views[active].title}</span>
    <div className="iv-track">
      {views.map(({ title, content }, index) => {
        const position = slot(index, active);
        const wrapped = from !== -1 && Math.abs(position - slot(index, from)) > middle;
        return <div className="iv-position" data-slot={position} data-wrap={wrapped} key={title}>
          <div className="iv-card">
            <div aria-hidden={position !== 0}>{content}</div>
            {position !== 0 && <button type="button" className="iv-select" tabIndex={-1} aria-label={title}
              onClick={() => {
                stage.current?.focus({ preventScroll: true });
                shift(position);
              }} />}
          </div>
        </div>;
      })}
      <a href="#mis-preview" className="iv-open" aria-label="Open the demo">{action}</a>
    </div>
    <div className="iv-controls">
      <button type="button" aria-label="Previous view" onClick={() => shift(-1)}>{previous}</button>
      <span aria-hidden="true">{views.map(({ title }, i) => <i key={title} data-active={i === active} />)}</span>
      <button type="button" aria-label="Next view" onClick={() => shift(1)}>{next}</button>
    </div>
  </div>;
}
