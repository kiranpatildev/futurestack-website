export const introSessionKey = 'futurestack.brand-intro.v3';
export const introStartupClass = 'intro-starting';

// The head runs this before the homepage can paint. Release the cover if hydration stalls.
export const introStartupScript = `(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try {
    if (sessionStorage.getItem(${JSON.stringify(introSessionKey)})) return;
  } catch {}
  const root = document.documentElement;
  root.classList.add(${JSON.stringify(introStartupClass)});
  setTimeout(() => root.classList.remove(${JSON.stringify(introStartupClass)}), 3000);
})();`;
