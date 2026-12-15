import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Eyebrow } from '@/components/editorial';
import { InquiryForm } from '@/components/inquiry-form';
import { walkthrough } from '@/data/catalog';

export const metadata: Metadata = { title: 'Contact', description: walkthrough.contactDescription };

export default function ContactPage() {
  return <section className="paper section-pad contact-page"><div className="shell contact-layout">
    <div><Eyebrow>Contact FutureStack</Eyebrow><h1>Let’s talk.</h1><p className="section-description">Tell us what you’re working on or which product you’d like to explore.</p></div>
    <Suspense fallback={<p className="form-loading" role="status">Loading inquiry form…</p>}><InquiryForm /></Suspense>
  </div></section>;
}
