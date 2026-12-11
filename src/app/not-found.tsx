import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Eyebrow } from '@/components/editorial';

export default function NotFound() {
  return <section className="paper section-pad legal-page"><div className="shell"><Eyebrow>404</Eyebrow><h1>Page not found.</h1>
    <Link className="text-link" href="/"><ArrowLeft size={17} aria-hidden="true" /> Back to home</Link>
  </div></section>;
}
