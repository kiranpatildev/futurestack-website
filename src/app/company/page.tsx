import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'About us', robots: { index: false, follow: true } };

export default function CompanyRedirect() {
  return <section className="shell section-pad">
    <meta httpEquiv="refresh" content="0;url=/about/" />
    <h1 className="section-title">About us</h1>
    <Link className="text-link" href="/about/">Continue to About us</Link>
  </section>;
}
