import { demoExplorer } from '@/data/catalog';

export const introSessionKey = 'futurestack.brand-intro.v3';
export const introStartupClass = 'intro-starting';

// The head runs this before the homepage can paint. Release the cover if hydration stalls.
export const introStartupScript = (brandEnabled: boolean) => `(() => {
  const root = document.documentElement;
  if (!${brandEnabled} || location.pathname !== '/') return;
  if (location.pathname + location.hash === ${JSON.stringify(demoExplorer.href)}) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try {
    if (sessionStorage.getItem(${JSON.stringify(introSessionKey)})) return;
  } catch {}
  root.classList.add(${JSON.stringify(introStartupClass)});
  setTimeout(() => root.classList.remove(${JSON.stringify(introStartupClass)}), 3000);
})();`;
