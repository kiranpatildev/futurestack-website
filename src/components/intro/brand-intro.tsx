'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { scenes, INTRO_SPEED, timing } from './config';
import type { IntroPlayer } from './motion';
import './intro.css';

const replayEvent = 'futurestack:play-intro';
const sessionKey = 'futurestack.brand-intro.v3';
let seenInDocument = false;

export function WatchIntro() {
  return (
    <button
      type="button"
      className="watch-intro"
      onClick={() => window.dispatchEvent(new Event(replayEvent))}
    >
      <RotateCcw size={14} aria-hidden="true" /> Watch intro
    </button>
  );
}

export function BrandIntro() {
  const ref = useRef<HTMLDialogElement>(null);
  const player = useRef<IntroPlayer | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    const mark = document.querySelector<HTMLElement>('.site-header .brand-mark');
    if (!dialog || !mark) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const root = document.documentElement;
    let disposed = false,
      starting = false,
      frame = 0,
      revealTimer = 0;

    function close(natural = false) {
      if (!dialog?.open) return;
      player.current?.stop();
      player.current = null;
      dialog.close();
      root.classList.remove('intro-playing');
      root.style.removeProperty('--intro-gutter');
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
    function click(event: MouseEvent) {
      if (event.target instanceof Element && event.target.closest('.intro-transport')) return;
      skip();
    }
    function key(event: KeyboardEvent) {
      if (!dialog?.open) return;
      if (
        event.key !== 'Escape' &&
        event.target instanceof Element &&
        event.target.closest('.intro-transport')
      )
        return;
      if (['Escape', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        event.stopPropagation();
        skip();
      }
    }
    async function begin(automatic: boolean) {
      if (automatic) {
        if (seenInDocument) return;
        try {
          if (sessionStorage.getItem(sessionKey)) return;
        } catch {
          /* Use the in-memory session. */
        }
      }
      if (starting || dialog?.open || preference.matches) return;
      starting = true;
      try {
        const { runIntro } = await import('./motion');
        if (disposed || preference.matches || !dialog || !mark) return;
        clearTimeout(revealTimer);
        root.classList.remove('intro-landing');
        setPaused(false);
        root.style.setProperty('--intro-gutter', `${window.innerWidth - root.clientWidth}px`);
        dialog.showModal();
        root.classList.add('intro-playing');
        seenInDocument = true;
        try {
          sessionStorage.setItem(sessionKey, '1');
        } catch {
          /* Use the in-memory session. */
        }
        dialog.querySelector<HTMLButtonElement>('.intro-skip')?.focus({ preventScroll: true });
        player.current = runIntro(dialog, mark, () => close(true), setPaused);
      } catch {
        skip();
      } finally {
        starting = false;
      }
    }
    function replay() {
      void begin(false);
    }
    function motionPreference() {
      root.classList.toggle('intro-available', !preference.matches);
      if (preference.matches) skip();
    }
    function afterPaint() {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          void begin(true);
        });
      });
    }
    motionPreference();
    if (document.readyState === 'complete') afterPaint();
    else window.addEventListener('load', afterPaint, { once: true });
    window.addEventListener(replayEvent, replay);
    dialog.addEventListener('click', click);
    window.addEventListener('keydown', key, true);
    preference.addEventListener('change', motionPreference);
    window.addEventListener('pagehide', skip);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      clearTimeout(revealTimer);
      window.removeEventListener('load', afterPaint);
      window.removeEventListener(replayEvent, replay);
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('pagehide', skip);
      preference.removeEventListener('change', motionPreference);
      dialog.removeEventListener('click', click);
      close();
      root.classList.remove('intro-available', 'intro-landing');
    };
  }, []);

  return (
    <dialog ref={ref} className="brand-intro" aria-label="FutureStack brand introduction">
      <div className="intro-surface" aria-hidden="true" />
      <div className="intro-layout" aria-hidden="true">
        <div className="intro-slot" />
        <div className="intro-editorial">
          {scenes.map((scene, i) => (
            <div className="intro-copy" key={scene.label}>
              <div className="intro-label">
                <i data-orange={i === 4 || i === 6} />
                {scene.label}
              </div>
              <div className="intro-title">{scene.title}</div>
              <p className="intro-sub">{scene.sub}</p>
            </div>
          ))}
        </div>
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
        <button
          type="button"
          className="intro-transport intro-playback"
          onClick={() => player.current?.toggle()}
        >
          {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
          {paused ? 'Play' : 'Pause'}
        </button>
        <div role="group" aria-label="Inspect a scene" className="intro-transport intro-ticks">
          {scenes.map((scene, index) => (
            <button
              type="button"
              key={scene.label}
              title={scene.label}
              aria-label={`Inspect ${scene.label}`}
              onClick={() => player.current?.inspect(index)}
            >
              <i />
            </button>
          ))}
        </div>
        <button type="button" className="intro-skip" aria-label="Skip introduction">
          Skip
        </button>
      </div>
    </dialog>
  );
}
