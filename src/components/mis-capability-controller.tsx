'use client';

import { useEffect } from 'react';

// Native dialogs supply modal focus, inertness and Esc; this only switches panels.
export function MisCapabilityController() {
  useEffect(() => {
    const root = document.querySelector('.mis-institutional');
    if (!root) return;
    let origin: HTMLElement | undefined;
    function click(event: Event) {
      const button = (event.target as Element).closest<HTMLButtonElement>('button[data-mis-open],button[data-mis-close]');
      const active = root!.querySelector<HTMLDialogElement>('dialog[open]');
      if (button) {
        if (button.hasAttribute('data-mis-close')) { active?.close(); return; }
        const next = document.getElementById(button.dataset.misOpen!) as HTMLDialogElement;
        if (active) active.close(); else origin = button;
        next.showModal();
        next.querySelector<HTMLElement>('.mis-panel-close')!.focus({ preventScroll: true });
      } else if (event.target === active) {
        const rect = active!.getBoundingClientRect(), pointer = event as MouseEvent;
        if (pointer.clientX < rect.left || pointer.clientX > rect.right || pointer.clientY < rect.top || pointer.clientY > rect.bottom) active!.close();
      }
    }
    function close() {
      if (!root!.querySelector('dialog[open]')) origin?.focus({ preventScroll: true });
    }
    root.addEventListener('click', click);
    root.addEventListener('close', close, true);
    return () => { root.removeEventListener('click', click); root.removeEventListener('close', close, true); };
  }, []);
  return null;
}
