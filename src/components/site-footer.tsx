import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { demoExplorer, products, productHref, solutions, solutionHref } from '@/data/catalog';
import { Brand, BrandMark } from './brand';
import { PageLink } from './page-link';

export function ContactBand() {
  return (
    <section className="contact-band">
      <div className="shell contact-band-inner">
        <div><span className="eyebrow"><span className="section-tick" /> Work with us</span>
          <h2>The future is<br /><span>built together.</span></h2>
          <p>Tell us about the institution, product or business challenge you’re working on.</p></div>
        <div className="actions"><Link className="button button-dark" href="/contact/">Let’s talk <ArrowUpRight size={18} aria-hidden="true" /></Link>
          <Link className="button button-outline" href="/products/">Explore our products <ArrowUpRight size={18} aria-hidden="true" /></Link></div>
        <BrandMark className="contact-watermark" />
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-intro"><Brand /><p>Software for how people<br />learn, work and operate.</p></div>
          <nav aria-label="Education products"><p className="footer-title">Products</p>{products.map(({ slug, name }) => <PageLink href={productHref(slug)} key={slug} prefetch={false}>{name}</PageLink>)}</nav>
          <nav aria-label="Enterprise solutions"><p className="footer-title">Solutions</p>{solutions.map(({ slug, name }) => <PageLink href={solutionHref(slug)} key={slug} prefetch={false}>{name}</PageLink>)}</nav>
          <nav aria-label="FutureStack and legal"><p className="footer-title">FutureStack</p><Link href="/careers/" prefetch={false}>Careers</Link><Link href="/about/" prefetch={false}>About us</Link><Link href={demoExplorer.href} prefetch={false}>{demoExplorer.label}</Link><Link href="/contact/" prefetch={false}>Contact us</Link><Link href="/privacy/" prefetch={false}>Privacy Policy</Link><Link href="/terms/" prefetch={false}>Terms of Use</Link></nav>
        </div>
        <div className="footer-low"><span>© {new Date().getFullYear()} FutureStack</span><a href="#top">Back to top <ArrowUpRight size={14} aria-hidden="true" /></a></div>
      </div>
    </footer>
  );
}
