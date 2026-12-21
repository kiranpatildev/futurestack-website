import { pageMetadata, siteTitle, siteDescription } from '@/lib/seo';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Eyebrow, Principles, SolutionList } from '@/components/editorial';
import { ProductExplorer } from '@/components/product-explorer';
import { ContactBand } from '@/components/site-footer';
import { BrandIntro, WatchIntro } from '@/components/intro/brand-intro';
import { PortfolioStack } from './portfolio-stack';
import './home.css';

export const metadata = pageMetadata('/', siteTitle, siteDescription);

const educationFlow = [
  ['Run', 'Institution and school operations'],
  ['Assess', 'Evaluation and assessment'],
  ['Support', 'Learning insights and tutoring'],
] as const;

export default function Home() {
  const introEnabled = process.env.NEXT_PUBLIC_INTRO !== 'off';
  return (
    <>
      <section className="hero portfolio-hero" aria-labelledby="home-heading">
        <div className="shell">
          <div className="hero-intro-row"><Eyebrow>Software engineering · Education · AI</Eyebrow>
            {introEnabled && <WatchIntro />}</div>
          <div className="hero-layout">
            <div className="hero-message">
              <h1 id="home-heading">
                <span className="hero-line"><b>Building technology</b></span>{' '}
                <span className="hero-line"><b>for a world</b></span>{' '}
                <span className="hero-line"><b>moving forward.</b></span>
              </h1>
              <div className="hero-aside">
                <p>FutureStack builds intelligent software products and custom technology for how people learn, work and operate.</p>
                <div className="actions"><Link className="button button-primary" href="#products">Explore products <ArrowDown size={16} aria-hidden="true" /></Link>
                  <Link className="button button-soft" href="/contact/">Talk to our team <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
              </div>
            </div>
            <PortfolioStack />
          </div>
          <div className="hero-photo">
            <Image src="/images/futurestack-architecture.webp" alt="" fill sizes="(max-width: 640px) 90vw, (max-width: 1600px) 90vw, 1440px" />
          </div>
        </div>
      </section>
      <section className="section-pad verticals" aria-labelledby="verticals-heading">
        <div className="shell">
          <h2 id="verticals-heading" className="section-title">Two directions.<br /><span>One vision for progress.</span></h2>
          <div className="verticals-layout">
            <article>
              <Eyebrow>Education products</Eyebrow>
              <h3>For the whole education ecosystem.</h3>
              <p>Tools for the people who run institutions, assess learning and support students.</p>
              <ol className="education-flow">
                {educationFlow.map(([label, description]) => <li key={label}><strong>{label}</strong><span>{description}</span></li>)}
              </ol>
              <Link className="text-link" href="#products">Explore education products <ArrowDown size={16} aria-hidden="true" /></Link>
            </article>
            <article className="enterprise-accent">
              <Eyebrow>Enterprise solutions</Eyebrow>
              <h3>Software built around your work.</h3>
              <p>Custom software, AI and digital infrastructure for organisations across industries.</p>
              <ol className="systems-flow" aria-label="Example enterprise architecture">
                {['Applications', 'APIs & integrations', 'Data & cloud'].map((label, index) => <li key={label}>{index > 0 && <ArrowRight size={14} aria-hidden="true" />}<span>{label}</span></li>)}
              </ol>
              <Link className="text-link" href="#solutions">Explore enterprise solutions <ArrowDown size={16} aria-hidden="true" /></Link>
            </article>
          </div>
        </div>
      </section>
      <section id="products" className="section-pad product-section" aria-labelledby="products-heading">
        <div className="shell">
          <div className="section-intro"><div><Eyebrow>Education products</Eyebrow><h2 id="products-heading" className="section-title">One connected ecosystem. <span>Six ways in.</span></h2></div>
            <p className="section-description">From institutional management and digital evaluation to personalised learning, explore how each product supports a different part of education.</p></div>
          <ProductExplorer />
        </div>
      </section>
      <section id="solutions" className="enterprise section-pad" aria-labelledby="solutions-heading">
        <div className="shell">
          <div className="section-intro"><div><Eyebrow>Enterprise software &amp; AI</Eyebrow><h2 id="solutions-heading" className="section-title">Built around <br /><span>the way you work.</span></h2></div>
            <p className="section-description">We build custom applications, connect systems and help teams put data and AI to work.</p></div>
          <SolutionList />
          <Link className="button button-outline" href="/solutions/">Explore enterprise solutions <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
      </section>
      <Principles />
      <ContactBand />
      {introEnabled && <BrandIntro />}
    </>
  );
}
