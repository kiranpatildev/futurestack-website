import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Eyebrow } from './editorial';

export function LegalPage({ title }: { title: string }) {
  return <section className="paper section-pad legal-page"><div className="shell"><Eyebrow>FutureStack legal</Eyebrow><h1>{title}</h1>
    <p className="section-description">Approved wording for this page is pending.</p>
    <Link className="text-link" href="/"><ArrowLeft size={17} aria-hidden="true" /> Back to home</Link>
  </div></section>;
}
