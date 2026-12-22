'use client';

import { RotateCcw } from 'lucide-react';

declare global {
  interface Window {
    FutureStackIntro?: { play: () => void };
  }
}

export function WatchIntro() {
  return (
    <button type="button" className="watch-intro" onClick={() => window.FutureStackIntro?.play()}>
      <RotateCcw size={14} aria-hidden="true" /> Replay intro
    </button>
  );
}
