'use client';

import { ArrowRight, Check, Copy } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { products, solutions, walkthrough } from '@/data/catalog';
import {
  type Inquiry,
  type InquiryField,
  inquiryTopics,
  SubmissionError,
  submitInquiry,
} from '@/lib/inquiries';
import { getTurnstileSiteKey, getVerification } from '@/lib/turnstile';

export function InquiryForm() {
  const params = useSearchParams();
  const topic = params.get('interest');
  const demo = params.get('intent') === 'demo';
  const interest = inquiryTopics.some(({ slug }) => slug === topic) ? (topic ?? '') : '';
  return <Form key={`${interest}-${demo}`} initialInterest={interest} demo={demo} />;
}

function Form({ initialInterest, demo }: { initialInterest: string; demo: boolean }) {
  const verificationAvailable = Boolean(getTurnstileSiteKey());
  const [reference, setReference] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<SubmissionError | null>(null);
  const request = useRef<AbortController | null>(null);
  const verification = useRef<HTMLDivElement>(null);
  const lastSubmission = useRef<{ payload: string; key: string } | null>(null);
  const prefix = useId();

  useEffect(() => () => request.current?.abort(), []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const container = verification.current;
    if (request.current || reference || !verificationAvailable || !container) return;
    const data = new FormData(event.currentTarget);
    const read = (name: string) => String(data.get(name) ?? '').trim();
    const inquiry: Inquiry = {
      name: read('name'),
      organization: read('organization'),
      email: read('email'),
      phone: read('phone'),
      interest: read('interest'),
      message: read('message'),
      website: read('website'),
    };
    const payload = JSON.stringify(inquiry);
    const controller = new AbortController();
    request.current = controller;
    setError(null);
    setBusy(true);
    try {
      if (lastSubmission.current?.payload !== payload) {
        lastSubmission.current = { payload, key: crypto.randomUUID() };
      }
      const token = await getVerification(container, demo ? 'demo' : 'enquiry', controller.signal);
      const result = await submitInquiry(
        inquiry,
        demo,
        lastSubmission.current.key,
        token,
        controller.signal,
      );
      if (!controller.signal.aborted) setReference(result);
    } catch (failure) {
      if (controller.signal.aborted) return;
      setError(
        failure instanceof SubmissionError
          ? failure
          : new SubmissionError(
              failure instanceof Error
                ? failure.message
                : 'The request could not be processed. Please try again.',
            ),
      );
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  function fieldProps(name: InquiryField) {
    const invalid = Boolean(error?.fields?.[name]?.length);
    return {
      name,
      disabled: busy,
      'aria-invalid': invalid || undefined,
      'aria-describedby': invalid ? `${prefix}-${name}` : undefined,
    };
  }

  function fieldError(name: InquiryField) {
    const errors = error?.fields?.[name];
    return errors?.length ? (
      <span className="form-error" id={`${prefix}-${name}`}>
        {errors.join(' ')}
      </span>
    ) : null;
  }

  return (
    <form
      className="inquiry-form"
      onSubmit={handleSubmit}
      onChange={() => {
        setReference('');
        setError(null);
      }}
      aria-busy={busy}
    >
      <div className="form-heading">
        <h2>{demo ? walkthrough.label : 'Tell us about your project'}</h2>
        <p>Required fields are marked with an asterisk.</p>
      </div>
      <label>
        Full name <span aria-hidden="true">*</span>
        <input {...fieldProps('name')} autoComplete="name" required maxLength={120} />
        {fieldError('name')}
      </label>
      <label>
        Organisation <span aria-hidden="true">*</span>
        <input {...fieldProps('organization')} autoComplete="organization" required maxLength={160} />
        {fieldError('organization')}
      </label>
      <label>
        Work email <span aria-hidden="true">*</span>
        <input type="email" {...fieldProps('email')} autoComplete="email" required maxLength={254} />
        {fieldError('email')}
      </label>
      <label>
        Phone <span className="optional">(optional)</span>
        <input type="tel" {...fieldProps('phone')} autoComplete="tel" maxLength={40} />
        {fieldError('phone')}
      </label>
      <label className="full-field">
        Product or service
        <select {...fieldProps('interest')} defaultValue={initialInterest}>
          <option value="">General inquiry</option>
          <optgroup label="Education products">
            {products.map(({ slug, name }) => (
              <option key={slug} value={slug}>
                {name}
              </option>
            ))}
          </optgroup>
          <optgroup label="Enterprise solutions">
            {solutions.map(({ slug, name }) => (
              <option key={slug} value={slug}>
                {name}
              </option>
            ))}
          </optgroup>
        </select>
        {fieldError('interest')}
      </label>
      <label className="full-field">
        Message <span aria-hidden="true">*</span>
        <textarea {...fieldProps('message')} rows={5} required maxLength={4000} />
        {fieldError('message')}
      </label>
      <div className="sr-only" aria-hidden="true">
        <label>
          Leave this field empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div ref={verification} className="turnstile-slot" />
      <div className="full-field form-end">
        <button
          className="button button-dark"
          type="submit"
          disabled={busy || Boolean(reference) || !verificationAvailable}
        >
          {busy ? 'Sending…' : demo ? walkthrough.submit : 'Send inquiry'}{' '}
          <ArrowRight size={17} aria-hidden="true" />
        </button>
        {!verificationAvailable && <p>Online inquiries are temporarily unavailable.</p>}
      </div>
      <div className="full-field form-status" role="status">
        {error && <p className="form-error">{error.message}</p>}
      </div>
      {reference && <InquirySuccess reference={reference} demo={demo} />}
    </form>
  );
}

function InquirySuccess({ reference, demo }: { reference: string; demo: boolean }) {
  const id = useId();
  const message = useRef<HTMLElement>(null);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');

  useEffect(() => {
    message.current?.focus();
  }, []);

  useEffect(() => {
    if (copyState !== 'copied') return;
    const timer = window.setTimeout(() => setCopyState('idle'), 2000);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(reference);
      setCopyState('copied');
    } catch {
      setCopyState('error');
    }
  }

  return (
    <section
      ref={message}
      className="full-field inquiry-success"
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-reply`}
    >
      <div className="inquiry-success-heading">
        <span className="inquiry-success-mark" aria-hidden="true"><Check size={20} /></span>
        <div>
          <h2 id={`${id}-title`}>{demo ? 'Demo request received' : 'Message received'}</h2>
          <p id={`${id}-reply`}>{demo
            ? 'Thank you for your interest in FutureStack. Our team will be in touch to discuss your requirements and arrange a demo.'
            : 'Thank you for reaching out. Our team will review your enquiry and get back to you.'}</p>
        </div>
      </div>
      <div className="inquiry-success-reference">
        <div>
          <p>Reference</p>
          <code>{reference}</code>
        </div>
        <button type="button" className="button button-soft" onClick={copyReference}>
          {copyState === 'copied' ? 'Copied' : 'Copy'}
          {copyState === 'copied' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
        </button>
      </div>
      <p className={copyState === 'error' ? 'form-error' : 'sr-only'} aria-live="polite" aria-atomic="true">
        {copyState === 'copied' && 'Reference copied to clipboard.'}
        {copyState === 'error' && 'Couldn’t copy the reference. You can select and copy it manually.'}
      </p>
    </section>
  );
}
