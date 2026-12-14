import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, BrainCircuit, BriefcaseBusiness, CloudCog, CodeXml, PenTool } from 'lucide-react';
import { Eyebrow } from '@/components/editorial';
import { CareersOpenings } from '@/components/careers/openings';
import { openingsSitemap } from '@/lib/recruitment';
import '../company-editorial.css';
import './careers.css';

export const metadata: Metadata = {
  title: 'Careers',
  description: 'Explore areas of work and apply to FutureStack LLP. See current roles or express interest in future opportunities in engineering, AI, design and operations.',
};

const departments = [
  { key: 'engineering', name: 'Software Engineering', icon: CodeXml, description: 'Frontend, backend, full-stack development, system architecture and enterprise software.' },
  { key: 'ai-data', name: 'Artificial Intelligence & Data Science', icon: BrainCircuit, description: 'Applied AI, machine learning, intelligent automation and data analytics.' },
  { key: 'cloud', name: 'Cloud & Infrastructure', icon: CloudCog, description: 'DevOps, cloud architecture, cybersecurity, scalability and system reliability.' },
  { key: 'product-design', name: 'Product & Design', icon: PenTool, description: 'Product development, UI/UX, interaction design and digital experiences.' },
  { key: 'operations', name: 'Business & Operations', icon: BriefcaseBusiness, description: 'Business development, institutional partnerships, sales and operations.' },
];

const culture = [
  ['Ownership', 'Follow the work from the first decision to how it behaves in production.'],
  ['Curiosity', 'Ask better questions, test assumptions and change your mind when the evidence changes.'],
  ['Engineering', 'Choose the simplest design that solves the problem and can be maintained over time.'],
  ['Impact', 'Judge the work by what it makes easier for the people who use it.'],
];

const hiring = [
  ['Apply', 'Share your résumé, relevant skills and any work you’d like us to see.'],
  ['Initial review', 'We look at your experience alongside what the role needs.'],
  ['Role-specific conversation', 'We discuss your work and how you’d approach a problem you might face in the role.'],
  ['Practical assessment', 'Some roles include a role-specific exercise.'],
  ['Final conversation and decision', 'We review what we’ve learned and discuss any remaining questions.'],
];

export default function CareersPage() {
  return <div className="company-editorial careers-page">
    <section className="company-hero paper">
      <div className="shell company-hero-grid">
        <div>
          <Eyebrow>Careers at FutureStack</Eyebrow>
          <h1>Build what<br /> comes next.</h1>
          <p className="section-description">Build practical software for institutions and businesses. Work through hard problems with care for the people who use what you ship.</p>
          <div className="actions">
            <Link className="button button-dark" href="/careers/apply/" prefetch={false}>Apply to FutureStack <ArrowUpRight size={17} aria-hidden="true" /></Link>
            <a className="button button-outline" href="#areas-of-work">Explore areas <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
        </div>
        <div className="career-hero-print" aria-hidden="true">
          <div className="career-hero-print-mark"><i /><i /><i /></div>
        </div>
      </div>
    </section>

    <section className="shell section-pad career-areas" id="areas-of-work" aria-labelledby="career-disciplines">
      <div className="section-intro">
        <div><Eyebrow>Areas of work</Eyebrow><h2 id="career-disciplines" className="section-title">Find your kind of work.</h2></div>
        <p className="section-description">Explore where you could contribute. Choose an area to express interest in future opportunities.</p>
      </div>
      <ul className="career-area-list">{departments.map(({ key, name, icon: Icon, description }) => <li key={key}>
        <Link className="career-area" data-area={key} href={`/careers/apply/?area=${key}`} prefetch={false} aria-label={`Apply for this area: ${name}`}>
          <span className="career-area-icon"><Icon size={23} strokeWidth={1.65} aria-hidden="true" /></span>
          <div><h3>{name}</h3><p>{description}</p></div>
          <span className="career-area-action">Apply for this area <ArrowUpRight size={16} aria-hidden="true" /></span>
        </Link>
      </li>)}</ul>
    </section>

    <section className="paper company-rule" id="open-positions" aria-labelledby="positions-title"><div className="shell section-pad company-spread">
      <div><Eyebrow>Current vacancies</Eyebrow><h2 id="positions-title" className="section-title">Open positions.</h2></div>
      <Suspense fallback={<p className="careers-status" role="status">Checking for open positions…</p>}><CareersOpenings /></Suspense>
      <noscript><p>Enable JavaScript to filter openings and submit applications. <a className="text-link" href={openingsSitemap}>View published role links</a></p></noscript>
    </div></section>

    <section className="shell section-pad company-spread" aria-labelledby="career-culture">
      <div><Eyebrow>How we work</Eyebrow><h2 id="career-culture" className="section-title">Own the work.<br /><span>Ask why.</span></h2></div>
      <dl className="company-lines">{culture.map(([name, description]) => <div key={name}>
        <dt>{name}</dt><dd>{description}</dd>
      </div>)}</dl>
    </section>

    <section className="career-internships" aria-labelledby="internships-title"><div className="shell section-pad company-spread">
      <div><Eyebrow>Internships and early careers</Eyebrow><h2 id="internships-title" className="section-title">Start with real problems.</h2></div>
      <div>
        <p className="section-description">Our internships are designed around practical product work. Learn to understand a problem, make considered trade-offs and improve software with the people who build it.</p>
        <Link className="button button-outline" href="/careers/?type=internship#open-positions" prefetch={false}>Explore internships <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
    </div></section>

    <section className="careers-process company-rule" aria-labelledby="hiring-title"><div className="shell section-pad company-spread">
      <div><Eyebrow>Hiring process</Eyebrow><h2 id="hiring-title" className="section-title">What to expect.</h2><p className="section-description">The steps may vary by role.</p></div>
      <ol className="company-lines hiring-sequence">{hiring.map(([name, description], index) => <li key={name}>
        <span className="hiring-order" aria-hidden="true">0{index + 1}</span><div><h3>{name}</h3><p>{description}</p></div>
      </li>)}</ol>
    </div></section>

    <section className="career-open-call" id="open-applications" aria-labelledby="career-open-call-title"><div className="shell section-pad company-spread">
      <div><Eyebrow>Open applications</Eyebrow><h2 id="career-open-call-title" className="section-title">What would you build with us?</h2></div>
      <div>
        <p className="section-description">Tell us about your skills, experience and the work you want to do. We’ll consider your application for future opportunities.</p>
        <div className="actions">
          <Link className="button button-soft" href="/careers/apply/" prefetch={false}>Apply to FutureStack <ArrowUpRight size={17} aria-hidden="true" /></Link>
          <Link className="button button-outline" href="/about/" prefetch={false}>Get to know us <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
      </div>
    </div></section>
  </div>;
}
