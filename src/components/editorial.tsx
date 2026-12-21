import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { principles, solutions, solutionHref } from '@/data/catalog';
import { CatalogIcon } from './icons';

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="eyebrow"><span className="section-tick" aria-hidden="true" />{children}</p>;
}

export function SolutionList() {
  return <ul className="solution-list">{solutions.map((item) => <li key={item.slug}>
    <Link href={solutionHref(item.slug)}>
      <span className="solution-icon"><CatalogIcon name={item.icon} size={25} /></span>
      <span className="solution-name">{item.name}</span><span className="solution-desc">{item.description}</span>
      <span className="solution-arrow"><ArrowUpRight size={21} aria-hidden="true" /></span>
    </Link>
  </li>)}</ul>;
}

export function Principles({ showLink = true, reveal = false }: { showLink?: boolean; reveal?: boolean }) {
  return (
    <section className="principles section-pad">
      <div className="shell principles-layout">
        <div><Eyebrow>How we work</Eyebrow><h2 className="section-title">{reveal
          ? 'Good technology starts with understanding.'.split(' ').map(word => <span key={word}>{word} </span>)
          : <>Good technology starts with <em>understanding.</em></>}</h2>
          {showLink && <Link href="/about/" className="text-link">About FutureStack <ArrowUpRight size={16} aria-hidden="true" /></Link>}
        </div>
        <ul className="principle-list">{principles.map(([title, description]) => <li key={title}>
          <ArrowDownRight size={20} aria-hidden="true" /><div><h3>{title}</h3><p>{description}</p></div>
        </li>)}</ul>
      </div>
    </section>
  );
}
