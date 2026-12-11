'use client';

import { ArrowRight, Download } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { products, solutions } from '@/data/catalog';
import { type Inquiry, inquiryGateway, inquiryTopics } from '@/lib/inquiries';

export function InquiryForm() {
  const params = useSearchParams();
  const topic = params.get('interest');
  const demo = params.get('intent') === 'demo';
  const interest = inquiryTopics.some(({ slug }) => slug === topic) ? topic ?? '' : '';
  return <Form key={`${interest}-${demo}`} initialInterest={interest} demo={demo} />;
}

function Form({ initialInterest, demo }: { initialInterest: string; demo: boolean }) {
  const [submission, setSubmission] = useState<{ status: 'preview' | 'sent'; inquiry: Inquiry } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const read = (name: string) => String(data.get(name) ?? '').trim();
    const inquiry: Inquiry = {
      name: read('name'), organization: read('organization'), email: read('email'), phone: read('phone'),
      interest: read('interest'), intent: demo ? 'demo' : 'project', message: read('message'),
    };
    setSubmission(null);
    setError('');
    if (!inquiry.name || !inquiry.organization || !inquiry.message) {
      setError('Enter your name, organisation and a message.');
      return;
    }
    setBusy(true);
    try {
      const result = await inquiryGateway.submit(inquiry);
      setSubmission({ ...result, inquiry });
    } catch {
      setError('The request could not be processed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function downloadDraft(inquiry: Inquiry) {
    const interest = inquiryTopics.find(({ slug }) => slug === inquiry.interest)?.name ?? 'General inquiry';
    const draft = [inquiry.intent === 'demo' ? 'Demo request' : 'Project inquiry', interest, '', inquiry.name, inquiry.organization, inquiry.email, inquiry.phone, '', inquiry.message].join('\n');
    const url = URL.createObjectURL(new Blob([draft], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'futurestack-inquiry.txt';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <form className="inquiry-form" onSubmit={handleSubmit} onChange={() => { if (submission) setSubmission(null); if (error) setError(''); }}>
    <div className="form-heading"><h2>{demo ? 'Request a demo' : 'Tell us about your project'}</h2><p>Required fields are marked with an asterisk.</p></div>
    <label>Full name <span aria-hidden="true">*</span><input name="name" autoComplete="name" required maxLength={120} /></label>
    <label>Organisation <span aria-hidden="true">*</span><input name="organization" autoComplete="organization" required maxLength={160} /></label>
    <label>Work email <span aria-hidden="true">*</span><input type="email" name="email" autoComplete="email" required maxLength={254} /></label>
    <label>Phone <span className="optional">(optional)</span><input type="tel" name="phone" autoComplete="tel" maxLength={40} /></label>
    <label className="full-field">Product or service<select name="interest" defaultValue={initialInterest}>
      <option value="">General inquiry</option>
      <optgroup label="Education products">{products.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}</optgroup>
      <optgroup label="Enterprise solutions">{solutions.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}</optgroup>
    </select></label>
    <label className="full-field">Message <span aria-hidden="true">*</span><textarea name="message" rows={5} required maxLength={4000} /></label>
    <div className="full-field form-end"><button className="button button-dark" type="submit" disabled={busy}>{busy ? 'Preparing…' : 'Preview inquiry'} <ArrowRight size={17} aria-hidden="true" /></button><p>Demo form. You can download your draft after previewing it.</p></div>
    <div className="full-field form-status" role="status">
      {error && <p className="form-error">{error}</p>}
      {submission?.status === 'sent' && <p>Your inquiry has been sent.</p>}
      {submission?.status === 'preview' && <div className="draft"><div><strong>Your draft is ready, {submission.inquiry.name}.</strong><p>The inquiry is available to download.</p></div><button className="text-link" type="button" onClick={() => downloadDraft(submission.inquiry)}>Download draft <Download size={17} aria-hidden="true" /></button></div>}
    </div>
  </form>;
}
