'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';

// Next handles route changes. Selecting the current page has no new route
// to scroll, so take the reader back to its start explicitly.
export function PageLink(props: Omit<ComponentProps<typeof Link>, 'onNavigate'>) {
  return <Link {...props} onNavigate={event => {
    if (props.href !== window.location.pathname) return;
    event.preventDefault();
    // Save the old anchor for Back without starting a second router scroll.
    if (window.location.hash || window.location.search) {
      window.history.pushState(null, '', props.href);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('main')?.focus({ preventScroll: true });
  }} />;
}
