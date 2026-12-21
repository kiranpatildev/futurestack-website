import { Pause, Play } from 'lucide-react';
import { BrandMark } from '@/components/brand';
import { productHref, products, type Product } from '@/data/catalog';
import { StackPlayer } from './stack-player';
import { StackScene } from './stack-scene';

const copy = {
  'mis-analytics': ['See your whole institution.', 'Compare attendance and results across departments.'],
  'digital-evaluation': ['Evaluate with clarity.', 'An examiner marks a handwritten answer on screen.'],
  'intelligent-school': ['Every school, connected.', 'Teachers share classroom updates with families.'],
  'student-performance-ai': ['Spot learning gaps early.', 'The amber topic shows where a learner needs support.'],
  'ai-assessment': ['AI drafts. People approve.', 'AI drafts questions. An educator reviews and approves them.'],
  'ai-student-tutor': ['One step at a time.', 'A learner works through a problem with guided hints.'],
} satisfies Record<Product['slug'], [string, string]>;

const layers = [
  ...products.map(({ slug, name }) => ({
    slug, name, href: productHref(slug), line: copy[slug][0], caption: copy[slug][1],
  })),
  { slug: 'custom' as const, name: 'Custom software & AI', href: '/solutions/',
    line: 'Built around you.', caption: 'Custom software takes shape around your workflow.' },
];

function Lights({ front = false }: { front?: boolean }) {
  return <svg className={front ? 'stack-lights front' : 'stack-lights back'} viewBox="0 0 420 606">
    {[0, 1, 2].map(i => <g className="stack-light" key={i}>
      <circle r="10" opacity=".14" /><circle r="4.5" stroke="white" strokeWidth="1.5" />
    </g>)}
  </svg>;
}

function StackFigure() {
  return <div className="portfolio-figure" aria-hidden="true">
    <svg width="0" height="0"><defs>
      <path id="plate-top" d="M-156 -10 -10 -78H10L156 -10 146 3 10 67H-10L-156 -2Z" />
      <g id="stack-plate">
        <path className="slab-left" d="M-156 -10 0 57V89H-10L-156 20Z" />
        <path className="slab-right" d="M0 57 156 -10V12L146 25 10 89H0Z" />
        <path fill="white" opacity=".15" d="M-10 64H10V89H-10Z" />
        <use href="#plate-top" fill="var(--face)" />
        <path fill="none" stroke="white" opacity=".55" d="M-155 -2 -10 67H10L146 3 155 -9" />
      </g>
    </defs></svg>
    <Lights />
    {layers.map(({ slug }, index) => (
      <div key={slug} className="portfolio-layer" data-level={index}>
        <div className="stack-arrival">
          <svg className="stack-wave" viewBox="-184 -90 420 180">
            <use href="#stack-plate" />
            {index === 0 && <g className="stack-logo">
              <g transform="matrix(3.1 1.46 -3.1 1.46 0 -44)"><BrandMark /></g>
            </g>}
            <g className="stack-inlay">
              <use href="#plate-top" fill="var(--accent-tint)" stroke="var(--blue)" strokeWidth="1.5" />
              <path fill="var(--blue)" d="M-10 67H10V89H-10Z" />
              <g transform="translate(0 -6)"><StackScene slug={slug} /></g>
            </g>
          </svg>
        </div>
      </div>
    )).reverse()}
    <Lights front />
  </div>;
}

export function PortfolioStack() {
  return <StackPlayer>
    <h2 className="sr-only">Products and services</h2>
    <div className="portfolio-visual">
      <StackFigure />
      {/* Pointer-only duplicates of the keyboard-accessible product links. */}
      <div className="stack-bands" aria-hidden="true">
        {layers.map(({ href, slug }, index) =>
          <a key={slug} href={href} tabIndex={-1} data-band={index} />)}
      </div>
    </div>
    <ol className="portfolio-labels">
      {layers.map(({ name, line, href, slug }, index) => <li key={slug}>
        <a href={href} data-label={index}><strong>{name}</strong><span>{line}</span></a>
      </li>)}
    </ol>
    <div className="stack-foot">
      <div className="stack-caption" aria-live="off">
        <p className="stack-hint">
          <span>Explore a layer or choose a product.</span>
          <span>Tap a layer to preview. Tap it again to open.</span>
        </p>
        {layers.map(({ slug, caption }) => <p key={slug} className="stack-description" hidden>{caption}</p>)}
      </div>
      <button type="button" className="portfolio-pause" aria-label="Pause product showcase">
        <Pause size={15} fill="currentColor" aria-hidden="true" />
        <Play size={15} fill="currentColor" aria-hidden="true" />
      </button>
    </div>
  </StackPlayer>;
}
