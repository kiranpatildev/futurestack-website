'use client';

import { ArrowUpRight, ChevronDown, Menu, X, Volume2, VolumeX } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { demoExplorer, products, productHref, solutions, solutionHref } from '@/data/catalog';
import { Brand } from './brand';
import { PageLink } from './page-link';

const sections = [
  { label: 'Products', title: 'Education products', href: '/products/', items: products, getHref: productHref },
  { label: 'Solutions', title: 'Enterprise solutions', href: '/solutions/', items: solutions, getHref: solutionHref },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [mobilePath, setMobilePath] = useState<string | null>(null);
  const [disclosure, setDisclosure] = useState<{ path: string; index: number } | null>(null);
  const header = useRef<HTMLElement>(null);
  const mobileToggle = useRef<HTMLButtonElement>(null);
  const disclosureButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const mobileOpen = mobilePath === pathname;
  const expanded = disclosure?.path === pathname ? disclosure.index : null;

  function close() {
    setMobilePath(null);
    setDisclosure(null);
  }

  useEffect(() => {
    if (!mobileOpen && expanded === null) return;
    function handlePointer(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) close();
    }
    document.addEventListener('pointerdown', handlePointer);
    return () => document.removeEventListener('pointerdown', handlePointer);
  }, [mobileOpen, expanded]);

  return (
    <header className="site-header" ref={header}
      onBlur={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close(); }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        if (expanded !== null) {
          setDisclosure(null);
          disclosureButtons.current[expanded]?.focus();
        } else if (mobileOpen) {
          close();
          mobileToggle.current?.focus();
        }
      }}>
      <div className="shell header-inner">
        <Brand onClick={close} />
        <button className="menu-toggle" type="button" aria-expanded={mobileOpen} aria-controls="main-nav"
          aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} ref={mobileToggle}
          onClick={() => { if (mobileOpen) close(); else setMobilePath(pathname); }}>
          {mobileOpen ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}
        </button>
        <nav id="main-nav" aria-label="Main navigation" className={`main-nav ${mobileOpen ? 'is-open' : ''}`}>
          {sections.map(({ label, title, href, items, getHref }, index) => (
            <div className="nav-disclosure" key={label}>
              <button type="button" aria-expanded={expanded === index} aria-controls={`nav-panel-${index}`}
                data-active={pathname.startsWith(href.slice(0, -1))}
                ref={(element) => { disclosureButtons.current[index] = element; }}
                onClick={() => setDisclosure(expanded === index ? null : { path: pathname, index })}>
                {label} <ChevronDown size={13} aria-hidden="true" />
              </button>
              <div className={`nav-panel ${index === 1 ? 'nav-panel-enterprise' : ''}`} id={`nav-panel-${index}`} hidden={expanded !== index}>
                <div className="shell nav-panel-inner">
                  <div className="nav-panel-top"><span className="eyebrow"><span className="section-tick" />{title}</span>
                    <PageLink href={href} onClick={close} prefetch={false}>View all {label.toLowerCase()} <ArrowUpRight size={14} aria-hidden="true" /></PageLink></div>
                  <ul>{items.map((item) => <li key={item.slug}><PageLink href={getHref(item.slug)} onClick={close} prefetch={false}>
                    <span>{item.name}</span><small>{item.description}</small>
                  </PageLink></li>)}</ul>
                </div>
              </div>
            </div>
          ))}
          <Link href="/careers/" onClick={close} prefetch={false} aria-current={pathname.startsWith('/careers') ? (pathname === '/careers/' || pathname === '/careers' ? 'page' : 'location') : undefined}>Careers</Link>
          <Link href="/about/" onClick={close} prefetch={false} aria-current={pathname === '/about/' || pathname === '/about' ? 'page' : undefined}>About us</Link>
          <div className="nav-mobile-actions"><HeaderActions onClick={close} /></div>
        </nav>
        {pathname === '/' && <div className="sound-slot">
          <button type="button" className="light-sound" aria-pressed="false" hidden>
            <VolumeX size={16}/><Volume2 size={16}/><span>Sound off</span><span>Sound on</span>
          </button>
          <button className="sound-invite" type="button" hidden>Enable sound?</button>
        </div>}
        <div className="nav-desktop-actions"><HeaderActions onClick={close} /></div>
      </div>
    </header>
  );
}

function HeaderActions({ onClick }: { onClick: () => void }) {
  return <>
    <Link className="button button-soft" href={demoExplorer.href} onClick={onClick} prefetch={false}>{demoExplorer.label}</Link>
    <Link className="button button-primary" href="/contact/" onClick={onClick}>Contact us <ArrowUpRight size={15} aria-hidden="true" /></Link>
  </>;
}
