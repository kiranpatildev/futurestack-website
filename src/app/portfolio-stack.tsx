import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, ChevronDown, MousePointerClick, Pause, Play, Plus, X } from 'lucide-react';
import { products, productHref, inquiryHref } from '@/data/catalog';
import { Eyebrow } from '@/components/editorial';
import { CatalogIcon } from '@/components/icons';
import { WatchIntro } from '@/components/intro/brand-intro';
import { StackScene } from './stack-scene';
import { FloorScene, FloorSymbols } from './floor-scenes';

// This order is local to the homepage. The worker samples the same SVGs in DOM order.
const order = [
  ['mis-analytics', 'See your whole institution.',
    'Compare attendance and results across departments, track approvals and review finances in one place.'],
  ['digital-evaluation', 'Evaluate with clarity.',
    'Mark scanned answers against a shared rubric and trace scoring decisions through moderation.'],
  ['ai-assessment', 'AI drafts. People approve.',
    'Draft question papers from your curriculum, then let educators review and approve each paper.'],
  ['student-performance-ai', 'Spot learning gaps early.',
    'See which topics students struggle with so teachers can decide what to revisit in class.'],
  ['ai-student-tutor', 'One step at a time.',
    'Give students hints and step-by-step guidance as they work through practice problems.'],
  ['intelligent-school', 'Every school, connected.',
    'Manage attendance, class schedules and notices, and keep parents informed throughout the school day.'],
] as const;
const chapters = order.map(([slug, line, overview]) => ({
  ...products.find(product => product.slug === slug)!, line, overview,
}));
const productNumber = (n: number) => String(n).padStart(2, '0');
const layers = [...chapters.map(chapter => ({
  ...chapter, href: productHref(chapter.slug), action: 'Explore product',
})), {
  slug: 'custom-software', name: 'Custom software & AI', line: 'Software built around your work.',
  href: '/solutions/', action: 'Explore solutions',
}];

export function PortfolioStack({ intro }: { intro: boolean }) {
  return <section className="shell hero light-hero" aria-labelledby="home-heading">
    <div className="hero-intro-row">
      <Eyebrow>Software engineering · Education · AI</Eyebrow>
      <div className="light-controls">
        {intro && <WatchIntro />}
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
      <div className="light-object">
        <div className="light-stack" aria-hidden="true">
          <FloorSymbols/>
          <div className="light-bands">
            {layers.map(({slug}, i) => <span key={slug} data-band={i}><i /><FloorScene index={i} slug={slug}/></span>)}
          </div>
          <svg viewBox="0 0 600 440" className="layer-symbol"><use /></svg>
        </div>
        <div className="stack-tools">
          <span className="layer-hint"><MousePointerClick size={16} aria-hidden="true" /> Select a layer or product to preview</span>
          <button type="button" id="light-pause" hidden>
            <span><Pause size={14} aria-hidden="true" />Pause animation</span>
            <span><Play size={14} aria-hidden="true" />Resume animation</span>
          </button>
        </div>
        <div className="layer-list" role="group" aria-label="Preview a product">
          {layers.map(({name,slug}, i) => <button type="button" key={slug} data-layer={i}
            aria-expanded="false" aria-controls={'preview-'+slug}>
            {name}<Plus size={16} aria-hidden="true" />
          </button>)}
        </div>
        {layers.map(({slug,href,action,name,line}) => <div key={slug} hidden className="layer-preview"
          id={'preview-'+slug} role="region" aria-labelledby={'label-'+slug}>
          <button type="button" className="layer-close" aria-label="Close preview"><X size={18}/></button>
          <h2 id={'label-'+slug}>{name}</h2>
          <p>{line}</p>
          <a className="button button-primary" href={href}>{action} <ArrowUpRight size={15}/></a>
          <a className="text-link" href={inquiryHref(slug,true)}>Book a walkthrough <ArrowUpRight size={14}/></a>
        </div>)}
      </div>
    </div>
  </section>;
}

export function ProductChapters() {
  return <section id="products" aria-label="Education products">
    <div className="scene-stops" aria-hidden="true">
      {chapters.map(({slug}) => <span key={slug} id={slug}/>)}
    </div>
    <div className="shell product-stage">
      <nav className="scene-rail" aria-label="Jump to a product">
        {chapters.map(({slug,name,icon}) => <a key={slug} href={'#'+slug}>
          <CatalogIcon name={icon} size={19}/>{name}
        </a>)}
        <button type="button" aria-label="Previous product"><ChevronLeft size={18}/></button>
        <label>
          <select aria-label="Select a product">{chapters.map(({slug,name}) =>
            <option key={slug} value={slug}>{name}</option>)}</select>
          <ChevronDown size={16} />
        </label>
        <button type="button" aria-label="Next product"><ChevronRight size={18}/></button>
      </nav>
      <div className="product-deck">
        {chapters.map(({slug,name,line,overview}, i) =>
          <article key={slug} className="light-chapter" aria-labelledby={slug+'-name'}>
            <div data-anchor><StackScene index={i} /></div>
            <div className="light-card">
              <div className="chapter-position">
                <span>Product <strong>{productNumber(i+1)}</strong> / {productNumber(chapters.length)}</span>
                <span className="chapter-steps" aria-hidden="true">
                  {chapters.map((step,j)=><i key={step.slug} data-active={j===i || undefined} />)}
                </span>
              </div>
              <h2 id={slug+'-name'}>{name}</h2>
              <p className="light-tag">{line}</p><p>{overview}</p>
              <div className="actions">
                <a className="button button-primary" href={productHref(slug)}>Explore product <ArrowUpRight size={16}/></a>
                <a className="text-link" href={inquiryHref(slug,true)}>Book a demo</a>
              </div>
            </div>
          </article>)}
      </div>
    </div>
  </section>;
}
