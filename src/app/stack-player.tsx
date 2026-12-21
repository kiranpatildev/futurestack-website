'use client';

import { useEffect, useRef, type ReactNode } from 'react';

const dwell = 2400;
const rest = 4000;
const resume = 3000;

export function StackPlayer({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current!;
    const stage = root.querySelector<HTMLElement>('.portfolio-visual')!;
    const art = stage.querySelector<HTMLElement>('.portfolio-figure')!;
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-label]'));
    const plates = links.map((_, i) => stage.querySelector<HTMLElement>(`[data-level="${i}"]`)!);
    const captions = root.querySelectorAll<HTMLElement>('.stack-caption p');
    const pause = root.querySelector<HTMLButtonElement>('.portfolio-pause')!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const events = new AbortController();
    const options = { signal: events.signal };

    let active = -1;
    let tapped = -1;
    let hovered = -1;
    let focused = -1;
    let manual = false;
    let paused = false;
    let onScreen = false;
    let visible = false;
    let remaining = resume;
    let deadline = 0;
    let clock = 0;
    let intent = 0;
    let frame = 0;

    function show(index: number) {
      active = index;
      root.toggleAttribute('data-open', index >= 0);
      root.toggleAttribute('data-manual', manual);
      plates.forEach((plate, i) => {
        plate.toggleAttribute('data-raised', i < index);
        plate.toggleAttribute('data-active', i === index);
        links[i].toggleAttribute('data-active', i === index);
      });
      captions.forEach((item, i) => { item.hidden = i !== index + 1; });
    }

    function stopClock() {
      if (!clock) return;
      remaining = Math.max(0, deadline - performance.now());
      window.clearTimeout(clock);
      clock = 0;
    }

    function schedule(delay?: number) {
      stopClock();
      if (delay !== undefined) remaining = delay;
      if (!visible || paused || motion.matches || hovered >= 0 || focused >= 0) return;
      deadline = performance.now() + remaining;
      clock = window.setTimeout(() => {
        clock = 0;
        manual = false;
        tapped = -1;
        show(active === links.length - 1 ? -1 : active + 1);
        schedule(active < 0 ? rest : dwell);
      }, remaining);
    }

    function select(index: number) {
      stopClock();
      window.clearTimeout(intent);
      manual = true;
      root.setAttribute('data-assembled', '');
      show(index);
    }

    function release() {
      if (focused >= 0) return select(focused);
      if (hovered >= 0) return select(hovered);
      if (paused || motion.matches) {
        if (visible) intent = window.setTimeout(() => show(-1), 80);
      } else schedule(resume);
    }

    function center() {
      cancelAnimationFrame(frame);
      frame = 0;
      art.style.removeProperty('transform');
    }

    function updateVisibility() {
      visible = onScreen && !document.hidden && !document.documentElement.classList.contains('intro-playing');
      root.toggleAttribute('data-suspended', !visible);
      if (!visible) {
        window.clearTimeout(intent);
        if (hovered >= 0) {
          hovered = -1;
          remaining = resume;
        }
        center();
      }
      schedule();
    }

    const observer = new IntersectionObserver(entries => {
      // A resize can queue both an exit and a return in the same batch.
      onScreen = entries[entries.length - 1].isIntersecting;
      updateVisibility();
    });
    observer.observe(stage);
    const intro = new MutationObserver(updateVisibility);
    intro.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', updateVisibility, options);
    motion.addEventListener('change', () => {
      center();
      root.setAttribute('data-assembled', '');
      if (!manual) show(-1);
      schedule(resume);
    }, options);

    root.querySelectorAll<HTMLElement>('[data-band], [data-label]').forEach(target => {
      const index = Number(target.dataset.band ?? target.dataset.label);
      target.addEventListener('pointerenter', event => {
        if (event.pointerType === 'touch' || !visible) return;
        stopClock();
        window.clearTimeout(intent);
        hovered = index;
        tapped = -1;
        intent = window.setTimeout(() => select(index), 80);
      }, options);
      target.addEventListener('pointerleave', event => {
        if (event.pointerType === 'touch' || hovered !== index) return;
        window.clearTimeout(intent);
        hovered = -1;
        release();
      }, options);

      if (target.hasAttribute('data-band')) {
        let touch = false;
        target.addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; }, options);
        target.addEventListener('click', event => {
          if (!touch || tapped === index) return;
          event.preventDefault();
          focused = hovered = -1;
          tapped = index;
          select(index);
          schedule(8000);
        }, options);
      } else {
        target.addEventListener('focus', () => {
          if (!target.matches(':focus-visible')) return;
          focused = index;
          tapped = -1;
          select(index);
        }, options);
        target.addEventListener('blur', () => {
          if (focused !== index) return;
          focused = -1;
          release();
        }, options);
      }
    });

    stage.addEventListener('pointermove', event => {
      if (!visible || motion.matches || paused || event.pointerType === 'touch' || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = stage.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - .5;
        const y = (event.clientY - box.top) / box.height - .5;
        const scale = 6 / Math.max(.5, Math.hypot(x, y));
        art.style.transform = `translate(${x * scale}px, ${y * scale}px)`;
      });
    }, options);
    stage.addEventListener('pointerleave', center, options);
    pause.addEventListener('click', () => {
      paused = !paused;
      center();
      root.toggleAttribute('data-paused', paused);
      root.setAttribute('data-assembled', '');
      pause.setAttribute('aria-label', paused ? 'Play product showcase' : 'Pause product showcase');
      schedule(manual ? resume : undefined);
    }, options);

    return () => {
      events.abort();
      observer.disconnect();
      intro.disconnect();
      stopClock();
      window.clearTimeout(intent);
      center();
    };
  }, []);

  return <div className="portfolio" ref={ref} data-suspended="">{children}</div>;
}
