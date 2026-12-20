import { ArrowDown, ArrowUpRight, Check, ChevronDown, Info } from 'lucide-react';
import { Eyebrow } from '@/components/editorial';
import { BreadcrumbStructuredData } from '@/components/structured-data';
import { inquiryHref, productContextHeadings, productDemoDisclaimer, productRollout, walkthrough } from '@/data/catalog';
import { pageMetadata } from '@/lib/seo';
import { capabilities, cycle, flow, questions, rollout } from './content';
import { DemoLoader } from './demo-loader';
import { Desk, initial } from './desk';
import '@/components/product-context.css';
import './evaluation.css';

const path = '/products/digital-evaluation/';
export const metadata = pageMetadata(path, 'Digital Evaluation | Marking and Moderation',
  'Mark scanned answer scripts with rubrics, compare examiner and moderator scores, and publish results under your ordinance with a record of every change.');

function Walkthrough({ outline = false }: { outline?: boolean }) {
  return <a className={`button ${outline ? 'button-outline' : 'button-primary'}`} href={inquiryHref('digital-evaluation', true)}>
    {walkthrough.label} <ArrowUpRight size={17} aria-hidden="true" />
  </a>;
}

function More({ label, items }: { label: string; items: string[] }) {
  return <details>
    <summary>{label}<ChevronDown size={17} aria-hidden="true" /></summary>
    <ul className="de-more">{items.map(item => <li key={item}>{item}</li>)}</ul>
  </details>;
}

export default function DigitalEvaluationPage() {
  return <div className="de-page">
    <BreadcrumbStructuredData items={[
      { name: 'Education products', path: '/products/' }, { name: 'Digital Evaluation', path },
    ]} />
    <section className="shell product-hero de-hero">
      <Eyebrow>Digital Evaluation</Eyebrow>
      <h1>Marking that stands up to <span>scrutiny.<svg viewBox="0 0 220 15" preserveAspectRatio="none" aria-hidden="true">
        <path fill="currentColor" d="M2 12Q76 -3 202 4Q217 5 216 8Q215 10 202 9Q91 5 5 15Z" />
      </svg></span></h1>
      <p className="section-description">Evaluate scanned answer scripts on-screen, moderate with confidence, and publish results with every decision on record.</p>
      <div className="actions">
        <a className="button button-primary" href="#evaluation-preview">Try the interactive demo <ArrowDown size={17} aria-hidden="true" /></a>
        <Walkthrough outline />
      </div>
      <p>Use it on its own or inside FutureStack MIS.</p>
    </section>

    <section className="shell product-demo" id="evaluation-preview" aria-labelledby="de-preview-title" tabIndex={-1}>
      <h2 className="sr-only" id="de-preview-title">Interactive evaluation demo</h2>
      <figure>
        <figcaption><Info size={16} aria-hidden="true" /><span>{productDemoDisclaimer}</span></figcaption>
        <DemoLoader><Desk state={initial} /></DemoLoader>
      </figure>
    </section>

    <section className="shell de-section de-flow">
      <h2 className="section-title">From answer sheet to published result.</h2>
      <ol>{flow.map(([title, line], i) => <li key={title}>
        <span aria-hidden="true">0{i + 1}</span><h3>{title}</h3><p>{line}</p>
      </li>)}</ol>
    </section>

    <section className="paper de-section de-later de-capabilities">
      <div className="shell">
        <h2 className="section-title">Inside Digital Evaluation.</h2>
        <div className="de-grid">{capabilities.map(card => <article key={card.title}>
          <h3>{card.title}</h3><p>{card.line}</p>
          <ul>{card.highlights.map(item => <li key={item}><Check size={16} aria-hidden="true" />{item}</li>)}</ul>
          <More label="All capabilities" items={card.more} />
        </article>)}</div>
      </div>
    </section>

    <section className="shell de-section de-later de-pair">
      <div><h2 className="section-title">Your ordinance, not ours.</h2>
        <p className="section-description">Configure your grading scheme, grace marks, eligibility and approval chain once. The same rules apply each time.</p></div>
      <dl className="de-rule">
        <div><dt>Eligibility</dt><dd>Who can sit the exam</dd></div>
        <div><dt>Grading scheme</dt><dd>How marks become grades</dd></div>
        <div><dt>Grace marks</dt><dd>When adjustments apply</dd></div>
        <div><dt>Approval chain</dt><dd>Who signs off</dd></div>
      </dl>
    </section>

    <section className="de-section de-later de-trust">
      <div className="shell de-pair">
        <div><h2 className="section-title">Every mark has a history.</h2>
          <p className="section-description">See who awarded a mark, who changed it and when.</p>
          <ul>{['Role-based access', 'Controlled access to scanned scripts', 'Secure archival'].map(item =>
            <li key={item}><Check size={17} aria-hidden="true" />{item}</li>)}</ul>
        </div>
        <div className="de-trail">
          <p>Sample audit trail · Script A-1042</p>
          <ol>{[['10:12', 'Examiner', 'Awarded 16/20'], ['11:08', 'Moderator', 'Changed 16 to 18'], ['11:15', 'Moderator', 'Confirmed 18/20']].map(([time, role, action]) =>
            <li key={time}><time>{time}</time><span>{role}</span><strong>{action}</strong></li>)}</ol>
        </div>
      </div>
    </section>

    <section className="shell de-section de-later de-fit">
      <h2 className="section-title">Stands alone. Plugs into MIS.</h2>
      <div className="de-options">
        <article><h3>On its own</h3><p>Run evaluation and results without another FutureStack product.</p></article>
        <article><h3>With FutureStack MIS</h3><p>Connect student, course and exam data. Share results across your institution.</p>
          <a className="text-link" href="/products/mis-analytics/">Explore FutureStack MIS <ArrowUpRight size={16} aria-hidden="true" /></a></article>
      </div>
      <div className="de-cycle">{cycle.map(({ phase, modules, more }) => <div key={phase}>
        <h3>{phase}</h3>
        <ul className="de-chips">{modules.map(item => <li key={item}>{item === 'Evaluation' ? <strong>{item}</strong> : item}</li>)}</ul>
        <More label="All modules" items={more} />
      </div>)}</div>
    </section>

    <section className="shell de-later de-audience">
      <h2>{productContextHeadings.audience}</h2>
      <ul className="de-chips">{['Controllers of examinations', 'Exam cells', 'Examiners', 'Moderators'].map(role => <li key={role}>{role}</li>)}</ul>
    </section>
    <section className="shell de-section de-later product-rollout">
      <h2>{productContextHeadings.rollout}</h2>
      <ol>{productRollout.map(({ title }, index) => <li key={title}><h3>{title}</h3><p>{rollout[index]}</p></li>)}</ol>
    </section>

    <section className="paper de-section de-later">
      <div className="shell de-faq">
        <h2 className="section-title">Common questions.</h2>
        <div>{questions.map(([question, answer]) => <details key={question}>
          <summary>{question}<ChevronDown size={20} aria-hidden="true" /></summary><p>{answer}</p>
        </details>)}</div>
      </div>
    </section>
    <section className="shell de-section de-later">
      <div className="product-walkthrough"><h2>{walkthrough.prompt}</h2><Walkthrough /></div>
    </section>
  </div>;
}
