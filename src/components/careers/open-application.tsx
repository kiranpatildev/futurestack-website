'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { getOpenings, type Openings } from '@/lib/recruitment';
import ApplicationForm from './application-form';

export function OpenApplication() {
  const params = useSearchParams();
  const [intake, setIntake] = useState<Openings>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getOpenings(controller.signal).then(setIntake).catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [attempt]);

  if (failed) return <div className="career-apply-state">
    <h2>The form couldn’t load.</h2>
    <p role="status">Please try again in a moment.</p>
    <button className="button button-outline" type="button" onClick={() => {
      setFailed(false);
      setAttempt((value) => value + 1);
    }}>Try again</button>
  </div>;

  if (!intake) return <p role="status">Loading the application form…</p>;

  if (!intake.general_applications) return <div className="career-apply-state">
    <h2>Open applications are paused.</h2>
    <p>You can still apply directly to any listed position.</p>
    <Link className="button button-outline" href="/careers/#open-positions" prefetch={false}>View open positions <ArrowUpRight size={17} aria-hidden="true" /></Link>
  </div>;

  const area = intake.options.areas.find(([value]) => value === params.get('area'))?.[0] ?? '';
  const employment = intake.options.employment_types.find(([value]) => value === params.get('employment'))?.[0] ?? '';
  return <ApplicationForm key={`${area}:${employment}`} privacy={intake.privacy} options={intake.options} initialArea={area} initialEmployment={employment} />;
}
