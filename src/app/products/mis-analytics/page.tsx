import { ArrowDown, ArrowUpRight, BookOpenCheck, ChevronDown, GraduationCap, Landmark, Wallet } from 'lucide-react';
import { Eyebrow } from '@/components/editorial';
import { MisInstitutionalSections } from '@/components/mis-institutional';
import { ProductPreview } from '@/components/product-preview';
import { BreadcrumbStructuredData } from '@/components/structured-data';
import { inquiryHref, productContextHeadings, productRollout, walkthrough } from '@/data/catalog';
import { roles } from '@/data/mis-demo';
import { pageMetadata } from '@/lib/seo';
import { InstitutionViews } from './institution-views';
import '@/components/product-context.css';
import './mis-page.css';

const path = '/products/mis-analytics/';
const title = 'MIS & Analytics';
const contact = inquiryHref('mis-analytics', true);
export const metadata = pageMetadata(path, title,
  'View academics, administration and finances together. Track attendance, review approvals and prepare accreditation reports with FutureStack MIS.');

const audiences = [
  { icon: Landmark, title: 'Institution leaders', line: 'Compare results across departments and review pending approvals.' },
  { icon: GraduationCap, title: 'Department teams', line: 'Track attendance, teaching plans and faculty workloads.' },
  { icon: Wallet, title: 'Finance staff', line: 'Check fee collections, outstanding balances and operating expenses.' },
];

const rollout = [
  'Map your departments, roles and approval flows.',
  'Set up views, roles and approvals around how you work.',
  'Start with one department or workflow.',
  'Introduce the platform to the remaining teams and review their support needs.',
];

const questions = [
  ['Do different roles see different views?', 'Yes. A department head can review academic performance, while an accountant can follow fee collections and expenses.'],
  ['Can we start with one department?', 'Yes. The pilot can cover a single department or one approval workflow.'],
  ['Does it work with Digital Evaluation?', 'Yes. Digital Evaluation can run inside FutureStack MIS or independently.'],
  ['Can leaders see attendance and results across departments?', 'Yes. Institution leaders can compare attendance and academic performance across departments.'],
  ['How do we get started?', 'Book a walkthrough. We’ll map your departments, roles and approvals with you and identify a workflow to pilot.'],
];

function Walkthrough({ outline = false }: { outline?: boolean }) {
  return <a href={contact} className={`button ${outline ? 'button-outline' : 'button-primary'}`}>
    {walkthrough.label} <ArrowUpRight size={17} aria-hidden="true" />
  </a>;
}

export default function MisAnalyticsPage() {
  return <>
    <BreadcrumbStructuredData items={[{ name: 'Education products', path: '/products/' }, { name: title, path }]} />
    <section className="shell product-hero institution-hero" aria-labelledby="mis-product-title">
      <Eyebrow>{title}</Eyebrow>
      <h1 id="mis-product-title">One view of your institution.</h1>
      <p className="section-description">Bring academic, administrative and financial work into one platform, with a clear view for every role.</p>
      <div className="actions">
        <a className="button button-primary" href="#mis-preview">Explore the MIS <ArrowDown size={17} aria-hidden="true" /></a>
        <Walkthrough outline />
      </div>
      <InstitutionViews />
    </section>

    <section id="mis-preview" className="product-detail-section mis-product-preview" aria-labelledby="mis-preview-heading" tabIndex={-1}>
      <div className="shell">
        <div className="product-demo-heading">
          <h2 className="section-title" id="mis-preview-heading">Explore the MIS</h2>
          <p className="section-description">See how eight roles work across the same institution.</p>
        </div>
        <ProductPreview slug="mis-analytics" expanded />
      </div>
    </section>

    <div className="shell institution-security">
      <MisInstitutionalSections securityOnly />
    </div>

    <div className="institution-guide">
      <section className="paper institution-roles" aria-labelledby="mis-roles-heading">
        <div className="shell">
          <header>
            <h2 id="mis-roles-heading" className="section-title">{productContextHeadings.audience}</h2>
            <p className="section-description">Each person sees the records and tasks relevant to their role.</p>
          </header>
          <div>
            <ul className="institution-teams">{audiences.map(({ icon: Icon, title, line }) =>
              <li key={title}>
                <Icon size={24} strokeWidth={1.65} aria-hidden="true" />
                <div><h3>{title}</h3><p>{line}</p></div>
              </li>
            )}</ul>
            <details>
              <summary>See all eight roles <ChevronDown size={18} aria-hidden="true" /></summary>
              <dl>{roles.map(role => <div key={role.label}><dt>{role.label}</dt><dd>{role.title}</dd></div>)}</dl>
            </details>
          </div>
        </div>
      </section>

      <section className="shell institution-module" aria-labelledby="connected-module">
        <div>
          <BookOpenCheck size={25} strokeWidth={1.65} aria-hidden="true" />
          <div>
            <h2 id="connected-module">Digital Evaluation</h2>
            <p>Move marking on-screen with rubrics, moderation and an audit trail. Use it inside MIS or on its own.</p>
          </div>
          <a className="text-link" href="/products/digital-evaluation/">Explore Digital Evaluation <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </section>

      <section className="shell product-rollout">
        <h2>{productContextHeadings.rollout}</h2>
        <ol>{productRollout.map(({ title }, index) => <li key={title}><h3>{title}</h3><p>{rollout[index]}</p></li>)}</ol>
      </section>

      <section className="paper institution-faq">
        <div className="shell">
          <h2 className="section-title">Common questions.</h2>
          <div>{questions.map(([question, answer]) => <details key={question}>
            <summary>{question}<ChevronDown size={19} aria-hidden="true" /></summary>
            <p>{answer}</p>
          </details>)}</div>
        </div>
      </section>

      <section className="shell institution-close">
        <h2 className="section-title">See your institution in one view.</h2>
        <Walkthrough />
      </section>
    </div>
  </>;
}
