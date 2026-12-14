'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Eyebrow } from '@/components/editorial';
import { getPosition, RecruitmentError, rolePageUrl, type Intake, type Job } from '@/lib/recruitment';

const ApplicationForm = dynamic(() => import('./application-form'), {
  loading: () => <p className="careers-status" role="status">Loading application form…</p>,
});

type Result = (Intake & { job: Job }) | 'unavailable' | 'closed';

export function CareerPosition() {
  const parameters = useSearchParams();
  const role = parameters.get('role') ?? '';
  if (!/^[a-z0-9_-]{1,140}$/i.test(role)) return <h1 className="section-title">Position unavailable.</h1>;
  return <PositionDetails key={role} slug={role} apply={parameters.get('apply') === '1'} />;
}

function PositionDetails({ slug, apply }: { slug: string; apply: boolean }) {
  const [result, setResult] = useState<Result>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getPosition(slug, controller.signal).then(setResult).catch((error: unknown) => {
      if (!controller.signal.aborted) setResult(error instanceof RecruitmentError && error.status === 404 ? 'closed' : 'unavailable');
    });
    return () => controller.abort();
  }, [slug, attempt]);

  useEffect(() => {
    if (!result || typeof result === 'string') return;
    if (!apply) window.location.replace(rolePageUrl(result.job));
  }, [result, apply]);

  if (result === 'closed') return <div className="careers-status"><h1 className="section-title">Position unavailable.</h1><p>This position is no longer accepting applications.</p></div>;
  if (result === 'unavailable') return <div className="careers-status"><h1 className="section-title">Couldn’t load this position.</h1>
    <button className="text-link" type="button" onClick={() => { setResult(undefined); setAttempt((value) => value + 1); }}>Try again</button></div>;
  if (!result) return <p className="careers-status" role="status">Loading position…</p>;

  const { job, privacy, options } = result;
  if (!apply) return <a className="text-link" href={rolePageUrl(job)}>View {job.title} <ArrowUpRight size={17} aria-hidden="true" /></a>;

  return <article>
    <header className="position-header">
      <Eyebrow>Apply for a position</Eyebrow><h1 className="section-title">{job.title}</h1>
      <p className="position-meta">{[job.area_label, job.kind_label, job.location].join(' · ')}</p>
      <a className="back-link" href={rolePageUrl(job)}><ArrowLeft size={16} aria-hidden="true" /> Back to role details</a>
    </header>
    <ApplicationForm job={job.slug} privacy={privacy} options={options} />
  </article>;
}
