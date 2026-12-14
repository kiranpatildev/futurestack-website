import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { BrandMark } from '@/components/brand';
import { Eyebrow } from '@/components/editorial';
import '../company-editorial.css';

export const metadata: Metadata = {
  title: 'About FutureStack',
  description: 'FutureStack LLP builds education products, enterprise technology and practical AI. Learn what we build and how we work.',
};

const values = [
  ['Ownership', 'Take responsibility for the decisions we make and the software we ship.'],
  ['Integrity', 'Be clear about what the software can do and how it uses data.'],
  ['Curiosity', 'Look closely at how people work before deciding what to build.'],
  ['Excellence', 'Care about the details people depend on, from a clear interface to a predictable release.'],
  ['Continuous improvement', 'Use what we learn in practice to make the next version better.'],
];

const approach = [
  ['Understand the work', 'Map the workflow, listen to the people doing it and agree on what should improve.'],
  ['Design for use', 'Test the important paths early, including the exceptions people run into.'],
  ['Build to last', 'Keep systems simple to operate and secure by design, with room to scale as needs change.'],
  ['Deploy and support', 'Plan the rollout around day-to-day work. Use feedback and operational data to guide improvements.'],
];

export default function AboutPage() {
  return <div className="company-editorial about-page">
    <section className="company-hero">
      <div className="shell company-hero-grid">
        <div><Eyebrow>About us · FutureStack LLP</Eyebrow>
          <h1>Technology<br /> with a <em>purpose.</em></h1>
          <p className="section-description">We build intelligent software products, enterprise systems and practical AI for the work people do every day.</p>
        </div>
        <div className="about-hero-print" aria-hidden="true"><BrandMark /></div>
      </div>
    </section>

    <section className="paper company-rule" aria-labelledby="about-story"><div className="shell section-pad company-spread">
      <div><Eyebrow>Where we started</Eyebrow><h2 id="about-story" className="section-title">Education was our <span>starting point.</span></h2></div>
      <div className="company-prose">
        <p>Education is our first product ecosystem. It brings us to a problem institutions know well. Academic records, evaluation and day-to-day operations often sit in separate systems, even when the people using them need to work together.</p>
        <p>The same problems show up in other organizations. Alongside education products, we build custom systems and AI around the specific workflows a team needs to improve.</p>
      </div>
    </div></section>

    <section className="shell section-pad about-directions" aria-labelledby="about-direction">
      <Eyebrow>Mission and vision</Eyebrow><h2 id="about-direction" className="section-title">What we’re working toward.</h2>
      <div className="about-pair">
        <div><h3>Our mission</h3><p>Build reliable, thoughtfully designed software that solves meaningful problems in real work.</p></div>
        <div><h3>Our vision</h3><p>Make it easier for organizations to operate, for people to work and for institutions to educate as they grow.</p></div>
      </div>
    </section>

    <section className="paper company-rule" aria-labelledby="about-business"><div className="shell section-pad company-spread">
      <div><Eyebrow>What we do</Eyebrow><h2 id="about-business" className="section-title">Two areas of work.</h2></div>
      <div className="about-business">
        <Link href="/products/" prefetch={false}><div><h3>Education Products</h3><p>Explore tools for institution management, digital evaluation, school operations and AI-assisted learning.</p></div><ArrowUpRight aria-hidden="true" /></Link>
        <Link href="/solutions/" prefetch={false}><div><h3>Enterprise Technology Solutions</h3><p>Explore custom software, connected enterprise systems and AI for specific business workflows.</p></div><ArrowUpRight aria-hidden="true" /></Link>
      </div>
    </div></section>

    <section className="shell section-pad company-spread" aria-labelledby="about-approach">
      <div><Eyebrow>Engineering philosophy</Eyebrow><h2 id="about-approach" className="section-title">How we build.</h2>
        <p className="section-description">Useful on the first day. Reliable over the years that follow.</p></div>
      <ol className="company-lines">{approach.map(([name, description]) => <li key={name}><h3>{name}</h3><p>{description}</p></li>)}</ol>
    </section>

    <section className="paper company-rule" aria-labelledby="about-values"><div className="shell section-pad company-spread">
      <div><Eyebrow>Our values</Eyebrow><h2 id="about-values" className="section-title">What we expect <span>of ourselves.</span></h2></div>
      <dl className="company-lines">{values.map(([name, description]) => <div key={name}><dt>{name}</dt><dd>{description}</dd></div>)}</dl>
    </div></section>

    <section className="about-closing"><div className="shell section-pad">
      <h2 className="section-title">Let’s build something useful.</h2>
      <div className="actions">
        <Link className="button button-soft" href="/contact/">Work with us <ArrowUpRight size={17} aria-hidden="true" /></Link>
        <Link className="button button-outline" href="/careers/" prefetch={false}>Explore careers <ArrowUpRight size={17} aria-hidden="true" /></Link>
        <Link className="button button-outline" href="/products/" prefetch={false}>Explore products <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
    </div></section>
  </div>;
}
