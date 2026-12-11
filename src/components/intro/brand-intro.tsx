'use client';

import { useEffect, useRef } from 'react';
import { scenes, INTRO_SPEED, timing } from './config';
import './intro.css';

const sessionKey = 'futurestack.brand-intro.v2';
let seenInDocument = false;

export function BrandIntro() {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const mark = document.querySelector<HTMLElement>('.site-header .brand-mark');
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    if (!dialog || !mark || preference.matches || seenInDocument) return;
    try {
      if (sessionStorage.getItem(sessionKey)) return;
    } catch {
      /* Storage can be disabled. */
    }

    let disposed = false,
      frame = 0,
      revealTimer = 0;
    let stop: (() => void) | undefined;
    const root = document.documentElement;
    function close(natural = false) {
      if (!dialog?.open) return;
      stop?.();
      dialog.close();
      root.classList.remove('intro-playing');
      if (natural)
        revealTimer = window.setTimeout(
          () => root.classList.remove('intro-landing'),
          timing.handoffCleanup / INTRO_SPEED,
        );
      else root.classList.remove('intro-landing');
    }
    function skip() {
      close();
    }
    function key(event: KeyboardEvent) {
      if (dialog?.open && ['Escape', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        event.stopPropagation();
        skip();
      }
    }
    async function begin() {
      const { runIntro } = await import('./motion');
      if (disposed || preference.matches || !dialog || !mark) return;
      dialog.showModal();
      root.classList.add('intro-playing');
      seenInDocument = true;
      try {
        sessionStorage.setItem(sessionKey, '1');
      } catch {
        /* Memory fallback above. */
      }
      dialog.querySelector('button')?.focus({ preventScroll: true });
      stop = runIntro(dialog, mark, () => close(true));
    }
    function afterPaint() {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          void begin().catch(skip);
        });
      });
    }
    if (document.readyState === 'complete') afterPaint();
    else window.addEventListener('load', afterPaint, { once: true });
    dialog.addEventListener('click', skip);
    window.addEventListener('keydown', key, true);
    preference.addEventListener('change', skip);
    window.addEventListener('pagehide', skip);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      clearTimeout(revealTimer);
      window.removeEventListener('load', afterPaint);
      dialog.removeEventListener('click', skip);
      window.removeEventListener('keydown', key, true);
      preference.removeEventListener('change', skip);
      window.removeEventListener('pagehide', skip);
      close();
      root.classList.remove('intro-landing');
    };
  }, []);
  return (
    <dialog ref={ref} className="brand-intro" aria-label="FutureStack brand introduction">
      <div className="intro-surface" aria-hidden="true" />
      <div className="intro-layout" aria-hidden="true">
        <div className="intro-editorial">
          {scenes.map((scene, i) => (
            <div className="intro-copy" key={scene.label} hidden>
              <div className="intro-mask">
                <div className="intro-line-inner intro-label">
                  <i data-orange={i === 4 || i === 6} />
                  {scene.label}
                </div>
              </div>
              <div className="intro-mask">
                <div className="intro-line-inner intro-title">{scene.title}</div>
              </div>
              <div className="intro-mask">
                <p className="intro-line-inner intro-sub">{scene.sub}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="intro-slot" />
      </div>
      <svg className="intro-stage" aria-hidden="true" />
      <div className="sr-only">
        {scenes.map((scene) => (
          <p key={scene.label}>
            {scene.label}. {scene.title} {scene.sub}
          </p>
        ))}
      </div>
      <div className="intro-controls">
        <div className="intro-ticks" aria-hidden="true">
          {scenes.map((s) => (
            <i key={s.label} />
          ))}
        </div>
        <button type="button" aria-label="Skip introduction">
          Skip
        </button>
      </div>
    </dialog>
  );
}
