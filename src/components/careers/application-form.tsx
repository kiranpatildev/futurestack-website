'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { RecruitmentError, sendApplication, type Intake, type Option } from '@/lib/recruitment';
import { getTurnstileSiteKey, getVerification } from '@/lib/turnstile';

const contactFields = [
  { name: 'name', label: 'Full name', type: 'text', autoComplete: 'name', maxLength: 120, required: true },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', maxLength: 254, required: true },
  { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel', maxLength: 40 },
  { name: 'location', label: 'City and country', type: 'text', autoComplete: 'address-level2', maxLength: 120 },
] as const;
const profileFields = [
  { name: 'github', label: 'GitHub URL', type: 'url', maxLength: 500 },
  { name: 'linkedin', label: 'LinkedIn URL', type: 'url', maxLength: 500 },
  { name: 'portfolio', label: 'Portfolio URL', type: 'url', maxLength: 500 },
] as const;

export default function ApplicationForm({ privacy, options, job, initialArea = '', initialEmployment = '' }: Intake & {
  job?: string;
  initialArea?: string;
  initialEmployment?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [attachment, setAttachment] = useState<File>();
  const key = useRef<string | null>(null);
  const request = useRef<AbortController | null>(null);
  const widget = useRef<HTMLDivElement>(null);
  const resumeInput = useRef<HTMLInputElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const extra = useRef<HTMLDetailsElement>(null);
  const limit = privacy.resume_limit_mib ?? 5;
  const uploadHelp = `Choose a PDF of ${limit} MB or less.`;

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    if (error || reference) feedback.current?.focus();
  }, [error, reference]);

  function onChange(event: FormEvent<HTMLFormElement>) {
    key.current = null;
    const input = event.target as HTMLInputElement;
    const { name } = input;
    if (name === 'resume') {
      const file = input.files?.[0];
      setAttachment(file);
      setFieldErrors((current) => ({ ...current, resume: file && !validResume(file) ? [uploadHelp] : [] }));
      return;
    }
    if (fieldErrors[name]) setFieldErrors((current) => ({ ...current, [name]: [] }));
  }

  function issue(name: string) {
    return fieldErrors[name]?.length ? <small id={`application-${name}-error`} className="application-field-error">{fieldErrors[name].join(' ')}</small> : undefined;
  }

  function state(name: string, help?: string) {
    const invalid = Boolean(fieldErrors[name]?.length);
    return { 'aria-invalid': invalid || undefined, 'aria-describedby': [help, invalid && `application-${name}-error`].filter(Boolean).join(' ') || undefined };
  }

  function validResume(file: File) {
    return file.size > 0 && file.size <= limit * 1024 * 1024 && /\.pdf$/i.test(file.name);
  }

  function choice(name: string, label: string, values?: Option[], initial = '') {
    if (!values?.length) return null;
    return <label>{label}<span> · optional</span>
      <select name={name} defaultValue={initial} {...state(name)}>
        <option value="">Select an option</option>{values.map(([value, title]) => <option key={value} value={value}>{title}</option>)}
      </select>{issue(name)}
    </label>;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current || !widget.current) return;
    const body = new FormData(event.currentTarget);
    const resume = body.get('resume');
    setError('');
    setFieldErrors({});
    if (!(resume instanceof File) || !validResume(resume)) {
      setFieldErrors({ resume: [attachment ? uploadHelp : 'Choose a PDF résumé.'] });
      setError('Check the highlighted field.');
      return;
    }
    if (!getTurnstileSiteKey()) {
      setError('Applications are temporarily unavailable. Please try again later.');
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    try {
      key.current ??= crypto.randomUUID();
      const token = await getVerification(widget.current, 'careers_apply', controller.signal);
      body.set('turnstile_token', token);
      body.set('privacy_version', privacy.version);
      if (job) body.set('job', job);
      const result = await sendApplication(body, key.current, controller.signal);
      if (!controller.signal.aborted) setReference(result.reference);
    } catch (cause) {
      if (controller.signal.aborted) return;
      if (cause instanceof RecruitmentError) {
        if (cause.status === 409) key.current = null;
        setFieldErrors(cause.fields ?? {});
        if (extra.current && ['github', 'linkedin', 'portfolio', 'education', 'skills', 'additional_information'].some((field) => cause.fields?.[field]?.length)) {
          extra.current.open = true;
        }
        setError(cause.fields?.job?.[0] ?? cause.message);
      } else {
        setError('We could not confirm receipt. Your entries are still here. Please try again.');
      }
    } finally {
      if (!controller.signal.aborted) setBusy(false);
      request.current = null;
    }
  }

  if (reference) return <div className="application-success" tabIndex={-1} ref={feedback}>
    <h2><Check size={21} aria-hidden="true" /> Application received</h2>
    <p>Keep this reference for your records.</p><p className="application-reference">{reference}</p>
  </div>;

  return <form className="career-application" onSubmit={submit} onChange={onChange} method="post" encType="multipart/form-data"
    onInvalidCapture={(event) => { if (event.target instanceof Node && extra.current?.contains(event.target)) extra.current.open = true; }}>
    <h2>Your application</h2>
    <p className="application-note">All fields are required unless marked optional.</p>
    {error && <div className="application-error" ref={feedback} tabIndex={-1} role="alert">{error}</div>}
    <fieldset disabled={busy}>
      <legend className="sr-only">Application details</legend>
      <div className="application-grid">
        {contactFields.map(({ name, label, type, maxLength, ...optional }) => <label key={name}>
          {label}{!('required' in optional) && <span> · optional</span>}
          <input type={type} name={name} maxLength={maxLength} {...optional} {...state(name)} />
          {issue(name)}
        </label>)}
        {!job && choice('area_of_interest', 'Preferred department', options.areas, initialArea)}
        {!job && choice('employment_preference', 'Employment preference', options.employment_types, initialEmployment)}
        {choice('experience_level', 'Experience level', options.experience_levels)}
        <div className="application-wide application-upload" role="group" aria-labelledby="application-resume-label">
          <p className="application-upload-label" id="application-resume-label">Résumé</p>
          <input ref={resumeInput} name="resume" type="file" accept="application/pdf,.pdf" hidden />
          <div className="application-upload-controls">
            <button className="button button-outline application-file-button" type="button"
              onClick={() => resumeInput.current?.click()} {...state('resume', 'application-resume-help')}>
              {attachment ? 'Change file' : 'Choose file'}
            </button>
            <span className="application-file-name" role="status">{attachment?.name ?? 'No file selected'}</span>
          </div>
          <small id="application-resume-help">One PDF, up to {limit} MB.</small>{issue('resume')}
        </div>
        <details ref={extra} className="application-wide application-extra">
          <summary>Add your background and work links <span>· optional</span></summary>
          <div className="application-grid">
            {profileFields.map(({ name, label, type, maxLength }) => <label key={name}>
              {label}<input type={type} name={name} maxLength={maxLength} {...state(name)} />{issue(name)}
            </label>)}
            <label className="application-wide">Education
              <textarea name="education" maxLength={1000} rows={2} {...state('education')} />{issue('education')}
            </label>
            <label className="application-wide">Skills and relevant experience
              <textarea name="skills" maxLength={2400} rows={4} {...state('skills')} />{issue('skills')}
            </label>
            <label className="application-wide">Additional information
              <textarea name="additional_information" maxLength={1600} rows={3} {...state('additional_information')} />{issue('additional_information')}
            </label>
          </div>
        </details>
      </div>
      <div hidden><input aria-label="Leave this field empty" tabIndex={-1} name="website" autoComplete="off" /></div>
      <p className="application-note">We schedule applications for deletion after {privacy.retention_days} days. <Link href="/privacy/#recruitment" target="_blank" rel="noopener" prefetch={false}>Recruitment privacy notice (opens in a new tab)</Link></p>
      <label className="application-check"><input type="checkbox" name="privacy_acknowledged" value="true" required {...state('privacy_acknowledged')} /><span>I have read the recruitment privacy notice.</span></label>
      {issue('privacy_acknowledged')}
      <div ref={widget} />
      <button className="button button-dark" type="submit">{busy ? 'Submitting…' : 'Submit application'} <ArrowRight size={17} aria-hidden="true" /></button>
    </fieldset>
    {busy && <p className="sr-only" role="status">Submitting your application.</p>}
  </form>;
}
