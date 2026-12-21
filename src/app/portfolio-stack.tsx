import { ArrowDown, ArrowUpRight, Pause, Play } from 'lucide-react';
import { products, productHref, inquiryHref } from '@/data/catalog';
import { Eyebrow } from '@/components/editorial';
import { WatchIntro } from '@/components/intro/brand-intro';
import { StackScene } from './stack-scene';

const chapters = [
  ['ai-assessment', 'Assess', 'AI drafts. People approve.', 'Questions are drafted by AI and approved by a teacher.'],
  ['digital-evaluation', 'Assess', 'Evaluate with clarity.', 'Answer sheets are marked on screen, line by line, with consistent results.'],
  ['student-performance-ai', 'Support', 'Spot learning gaps early.', 'Surface weak topics before they become weak results.'],
  ['ai-student-tutor', 'Support', 'One step at a time.', 'Weak topics are taught as a guided conversation.'],
  ['intelligent-school', 'Run', 'Every school, connected.', 'Teachers, parents and classrooms see the same picture.'],
  ['mis-analytics', 'Run', 'See your whole institution.', products[0].description],
] as const;

const layers = [...products.map(({slug,name}) => ({
  name, href: productHref(slug), line: chapters.find(c => c[0] === slug)![2],
})), { name: 'Custom software & AI', href: '/solutions/', line: 'Software built around your work.' }];

export function PortfolioStack({ intro }: { intro: boolean }) {
  return <section className="shell hero light-hero" aria-labelledby="home-heading">
    <div className="hero-intro-row">
      <Eyebrow>Software engineering · Education · AI</Eyebrow>
      <div className="light-controls">
        {intro && <WatchIntro />}
        <button type="button" id="light-pause" aria-label="Pause motion" hidden>
          <Pause size={14} /><Play size={14} />
        </button>
      </div>
    </div>
    <div className="light-layout">
      <div className="light-message">
        <h1 id="home-heading">
          <span className="hero-line"><b>Building technology</b></span>{' '}
          <span className="hero-line"><b>for a world</b></span>{' '}
          <span className="hero-line"><b>moving forward.</b></span>
        </h1>
        <p className="section-description">FutureStack builds intelligent software products and custom technology for how people learn, work and operate.</p>
        <div className="actions">
          <a className="button button-primary" href="#products">Explore products <ArrowDown size={16} /></a>
          <a className="button button-soft" href="/contact/">Talk to our team <ArrowUpRight size={16} /></a>
        </div>
      </div>
      <div className="light-picker">
        <div className="layer-pills" role="group" aria-label="Preview a layer">
          {layers.map((item,i) => <button type="button" key={item.href} data-layer={i} aria-pressed="false">{item.name}</button>)}
        </div>
        <p className="light-cue">Tap a layer. <span>Hold to gather the light. Scroll to follow one answer sheet.</span></p>
      </div>
      <div className="light-object">
        <div className="light-stack" data-anchor>
          <div className="light-poster" />
          <div className="light-bands" aria-hidden="true">
            {layers.map((l,i) => <span key={i} data-band={i}><span>{l.name}</span></span>)}
          </div>
        </div>
        <div className="layer-caption" aria-live="polite" aria-atomic="true">
          {layers.map(item => <a hidden key={item.href} href={item.href}>
            <strong>{item.name}</strong> {item.line} <ArrowUpRight size={16} />
          </a>)}
        </div>
      </div>
    </div>
  </section>;
}

export function SceneRail() {
  return <nav className="scene-rail" aria-label="Jump to a product">
    {chapters.map(([slug]) => <a key={slug} href={'#'+slug} aria-label={products.find(p=>p.slug===slug)!.name} />)}
  </nav>;
}

export function ProductChapters() {
  return <div id="products">
    {chapters.map(([slug, group, title, copy], i) =>
      <section key={slug} id={slug} className="shell light-chapter" aria-labelledby={slug+'-name'}>
        <div data-anchor><StackScene index={i} /></div>
        <div className="light-card">
          <Eyebrow>0{i+1} / 06 · {group}</Eyebrow>
          <h2 id={slug+'-name'}>{products.find(p=>p.slug===slug)!.name}</h2>
          <p className="light-tag">{title}</p><p>{copy}</p>
          <div className="actions">
            <a className="button button-primary" href={productHref(slug)}>Explore product <ArrowUpRight size={16}/></a>
            <a className="text-link" href={inquiryHref(slug,true)}>Book a walkthrough</a>
          </div>
        </div>
      </section>)}
  </div>;
}
