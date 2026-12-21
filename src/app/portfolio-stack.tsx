import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { productHref, products, type Product } from '@/data/catalog';

const taglines = {
  'mis-analytics': 'See your whole institution.',
  'digital-evaluation': 'Evaluate with clarity.',
  'intelligent-school': 'Every school, connected.',
  'student-performance-ai': 'Spot learning gaps early.',
  'ai-assessment': 'AI drafts. People approve.',
  'ai-student-tutor': 'One step at a time.',
} satisfies Record<Product['slug'], string>;

const layers = [
  ...products.map(product => ({
    title: product.name, line: taglines[product.slug], href: productHref(product.slug),
  })),
  { title: 'Custom software & AI', line: 'Built around you.', href: '/solutions/' },
];

function StackFigure() {
  return <svg className="portfolio-figure" viewBox="0 0 348 504" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <g id="stack-slab">
        <path className="slab-left" d="M-135 -9 1 54V76L0 77L-131 11.5Q-135 9.5 -135 5Z" />
        <path className="slab-right" d="M135 -9 0 54V77L131 11.5Q135 9.5 135 5Z" />
        <path className="slab-top" d="M-135 -9 0 -76.5 135 -9 0 58.5Z" />
      </g>
    </defs>
    {layers.map(({ title, href }, i) => {
      const base = i === layers.length - 1;
      const y = 84 + i * 56;
      return <g key={title} className="portfolio-layer" data-level={i} transform={`translate(158 ${y})`}>
        <g className="portfolio-slab">
          <g className="portfolio-face" transform={base ? 'scale(1.111)' : undefined}>
            <use href="#stack-slab" />
            {i === 0 && <g transform="matrix(.68 .34 -.68 .34 0 -42)" className="slab-mark">
              <path d="M0 0H120L96 30H0ZM0 45H84L60 75H0ZM0 90H48L24 120H0Z" />
            </g>}
          </g>
        </g>
        <a href={href} tabIndex={-1} className="portfolio-slab-link">
          <path className="portfolio-hit" transform={base ? 'scale(1.111)' : undefined}
            d="M-135 -9 0 -76.5 135 -9V5Q135 9.5 131 11.5L0 77-131 11.5Q-135 9.5 -135 5Z" />
        </a>
      </g>;
    }).reverse()}
  </svg>;
}

export function PortfolioStack() {
  const arrow = <ArrowUpRight size={15} aria-hidden="true" />;
  return <div className="portfolio">
    <h2 className="sr-only">Products and services</h2>
    <div className="portfolio-visual">
      <StackFigure />
      <label className="portfolio-pause">
        <input className="sr-only" type="checkbox" aria-label="Pause stack animation" />
        <Pause size={14} aria-hidden="true" />
        <Play size={14} aria-hidden="true" />
      </label>
    </div>
    <ol className="portfolio-labels">
      {layers.map(({ title, line, href }, i) => <li key={href}>
        <a href={href} data-label={i}>
          <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
          <span><strong>{title}</strong><span>{line}</span></span>
          {arrow}
        </a>
      </li>)}
    </ol>
  </div>;
}
