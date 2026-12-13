import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Eyebrow } from './editorial';

export function LegalPage({ title, children }: { title: string; children?: ReactNode }) {
  return <section className="paper section-pad legal-page"><div className="shell"><Eyebrow>FutureStack legal</Eyebrow><h1>{title}</h1>
    {children ?? <p className="section-description">Approved wording for this page is pending.</p>}
    <Link className="text-link" href="/"><ArrowLeft size={17} aria-hidden="true" /> Back to home</Link>
  </div></section>;
}
