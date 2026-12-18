import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';

export const metadata = pageMetadata('/about/', 'About us', 'Learn about FutureStack LLP, our education products and enterprise software.', false);

export default function CompanyRedirect() {
  return <section className="shell section-pad">
    <meta httpEquiv="refresh" content="0;url=/about/" />
    <h1 className="section-title">About us</h1>
    <Link className="text-link" href="/about/">Continue to About us</Link>
  </section>;
}
