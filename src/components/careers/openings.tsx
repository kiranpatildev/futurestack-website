'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { getOpenings, rolePageUrl, type Openings } from '@/lib/recruitment';

const deadlineDate = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });

export function CareersOpenings() {
  const [data, setData] = useState<Openings>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const internship = useSearchParams().get('type') === 'internship';

  useEffect(() => {
    const controller = new AbortController();
    getOpenings(controller.signal).then(setData).catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [attempt]);

  if (!data) return <div className="careers-status">
    {failed ? <><p role="status">Openings are temporarily unavailable.</p><button type="button" className="text-link" onClick={() => {
      setFailed(false);
      setAttempt((value) => value + 1);
    }}>Try again <ArrowRight size={16} aria-hidden="true" /></button></> : <p role="status">Checking for open positions…</p>}
  </div>;

  return <JobBoard key={String(internship)} data={data} internship={internship} />;
}

function JobBoard({ data, internship }: { data: Openings; internship: boolean }) {
  const [area, setArea] = useState('');
  const [kind, setKind] = useState(internship ? 'internship' : '');
  const areas = Array.from(new Map(data.jobs.map((job) => [job.area, job.area_label])));
  const kinds = new Map(data.jobs.map((job) => [job.kind, job.kind_label]));
  if (internship) kinds.set('internship', 'Internship');
  const jobs = data.jobs.filter((job) => (!area || job.area === area) && (!kind || job.kind === kind));
  const matchingInternship = kind === 'internship' && !data.jobs.some((job) => job.kind === 'internship');

  return <div className="careers-openings">
    {(areas.length > 1 || kinds.size > 1 || internship) && <div className="careers-filters">
      {areas.length > 1 && <label>Area of work<select value={area} onChange={(event) => setArea(event.target.value)}>
        <option value="">All areas</option>{areas.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select></label>}
      {(kinds.size > 1 || internship) && <label>Employment type<select value={kind} onChange={(event) => setKind(event.target.value)}>
        <option value="">All types</option>{Array.from(kinds, ([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select></label>}
    </div>}
    {data.jobs.length > 0 && <p className="careers-result-count" role="status">{jobs.length} {jobs.length === 1 ? 'position' : 'positions'}</p>}
    {jobs.length > 0 ? <ul className="career-jobs">{jobs.map((job) => <li key={job.slug}>
      <a href={rolePageUrl(job)}>
        <div>
          <p className="career-job-area">{job.area_label}</p><h3>{job.title}</h3>
          <p className="career-job-meta">{[job.kind_label, job.location, job.arrangement_label].filter(Boolean).join(' · ')}</p>
          <p>{job.summary}</p>
          {job.deadline && <p className="career-job-deadline">Apply by <time dateTime={job.deadline}>{deadlineDate.format(new Date(job.deadline))} (UTC)</time></p>}
        </div>
        <ArrowUpRight size={23} aria-hidden="true" />
      </a>
    </li>)}</ul> : <div className="careers-status careers-empty">
      <h3>{matchingInternship ? 'Looking for an internship?' : data.jobs.length ? 'No positions match these filters.' :
        data.general_applications ? 'Great talent doesn’t always wait for an opening.' : 'Check back for future roles.'}</h3>
      {data.general_applications && <p>{matchingInternship ? 'Tell us what you’d like to learn and build. We’ll consider your interest for future internships.' :
        'Share your skills and what you’d like to build. We welcome applications for future opportunities.'}</p>}
      <div className="actions">
        {data.general_applications && <Link className="button button-dark" href={kind === 'internship' ? '/careers/apply/?employment=internship' : '/careers/apply/'} prefetch={false}>Apply to FutureStack <ArrowUpRight size={17} aria-hidden="true" /></Link>}
        {(area || kind) && <button type="button" className="text-link" onClick={() => { setArea(''); setKind(''); }}>See all positions <ArrowRight size={16} aria-hidden="true" /></button>}
      </div>
    </div>}
  </div>;
}
