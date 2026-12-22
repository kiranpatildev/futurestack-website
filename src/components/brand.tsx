import { PageLink } from './page-link';

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg className={className} width="26" height="26" viewBox="0 0 120 120" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M0 0h120L96 30H0zm0 45h84L60 75H0zm0 45h48l-24 30H0z" />
    </svg>
  );
}

export function Brand({ onClick, header }: { onClick?: () => void; header?: boolean }) {
  return (
    <PageLink className="brand" href="/" onClick={onClick} aria-label="FutureStack home">
      <img className="brand-mark" data-fs-logo={header ? '' : undefined} src="/futurestack-icon-black.svg" width="25" height="25" alt="" />
      <span className="brand-word">FutureStack</span>
    </PageLink>
  );
}
