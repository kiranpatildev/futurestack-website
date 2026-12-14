import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Eyebrow } from '@/components/editorial';
import { OpenApplication } from '@/components/careers/open-application';
import '../../company-editorial.css';
import '../careers.css';

export const metadata: Metadata = {
  title: 'Apply to FutureStack',
  description: 'Express interest in future opportunities at FutureStack LLP.',
  robots: { index: false, follow: true },
};

export default function ApplyPage() {
  return <section className="career-apply paper" aria-labelledby="career-apply-title">
    <div className="shell career-apply-layout">
      <div className="career-apply-intro">
        <Link className="back-link" href="/careers/" prefetch={false}><ArrowLeft size={16} aria-hidden="true" /> Back to Careers</Link>
        <Eyebrow>Open application</Eyebrow>
        <h1 id="career-apply-title" className="section-title">Apply to FutureStack.</h1>
        <p className="section-description">Tell us what you do well and what you’d like to build. Choose a department if you have one in mind.</p>
        <p className="career-apply-note">We consider open applications for future opportunities. Applying doesn’t guarantee an interview or employment.</p>
      </div>
      <div className="career-apply-panel">
        <Suspense fallback={<p role="status">Loading the application form…</p>}><OpenApplication /></Suspense>
        <noscript><p>Enable JavaScript to submit an application.</p></noscript>
      </div>
    </div>
  </section>;
}
