'use client';

import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { products, productHref, solutions, solutionHref } from '@/data/catalog';
import { Brand } from './brand';
import { ProductExplorer } from './product-explorer';

const sections = [
  { label: 'Products', href: '/products/' },
  { label: 'Solutions', href: '/solutions/' },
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
  const currentPath = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const currentProduct = products.find((product) => productHref(product.slug) === currentPath)?.slug;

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
          event.preventDefault();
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
          {sections.map(({ label, href }, index) => (
            <div className="nav-disclosure" key={label}>
              <button type="button" aria-expanded={expanded === index} aria-controls={`nav-panel-${index}`}
                data-active={pathname.startsWith(href.slice(0, -1))}
                ref={(element) => { disclosureButtons.current[index] = element; }}
                onClick={() => setDisclosure(expanded === index ? null : { path: pathname, index })}>
                {label} <ChevronDown size={13} aria-hidden="true" />
              </button>
              <div className={`nav-panel ${label === 'Products' ? 'nav-panel-products' : 'nav-panel-enterprise'}`} id={`nav-panel-${index}`} hidden={expanded !== index}>
                <div className="shell nav-panel-inner">
                  {label === 'Products' ? expanded === index && (
                    <ProductExplorer placement="menu" initialProduct={currentProduct} onNavigate={close} />
                  ) : <>
                    <div className="nav-panel-top"><span className="eyebrow"><span className="section-tick" />Enterprise solutions</span>
                      <Link href={href} onClick={close} prefetch={false}>View all solutions <ArrowUpRight size={14} aria-hidden="true" /></Link></div>
                    <ul className="nav-solution-list">{solutions.map((item) => <li key={item.slug}><Link href={solutionHref(item.slug)} onClick={close} prefetch={false}>
                      <span>{item.name}</span><small>{item.description}</small>
                    </Link></li>)}</ul>
                  </>}
                </div>
              </div>
            </div>
          ))}
          <Link href="/about/" onClick={close} aria-current={pathname === '/about/' ? 'page' : undefined}>Company</Link>
          <div className="nav-mobile-actions"><HeaderActions onClick={close} /></div>
        </nav>
        <div className="nav-desktop-actions"><HeaderActions onClick={close} /></div>
      </div>
    </header>
  );
}

function HeaderActions({ onClick }: { onClick: () => void }) {
  return <>
    <Link className="button button-soft" href="/products/#explorer" onClick={onClick}>View demo</Link>
    <Link className="button button-primary" href="/contact/" onClick={onClick}>Contact us <ArrowUpRight size={15} aria-hidden="true" /></Link>
  </>;
}
