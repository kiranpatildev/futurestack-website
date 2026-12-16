import type { ReactNode } from 'react';
import { sampleDataLabel } from '@/data/catalog';
import './workspace.css';

export type DemoProps = { expanded: boolean };

export function DemoFrame({ theme, expanded, icon, name, context, children }: DemoProps & {
  theme: 'school' | 'performance' | 'assessment' | 'tutor';
  icon: ReactNode;
  name: string;
  context: string;
  children: ReactNode;
}) {
  return <section className={`live-workspace demo-${theme}`} data-expanded={expanded} aria-label={`Interactive ${name} product demo`}>
    <header className="demo-card-header">
      <span className="live-brand-mark">{icon}</span>
      <div className="live-brand"><strong>{name}</strong><span>{context}</span></div>
      <span className="demo-sample-badge">{sampleDataLabel}</span>
    </header>
    {children}
  </section>;
}

export function DemoChoices<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return <div className="live-choices" role="group" aria-label={label}>
    {options.map((option) => <button type="button" aria-pressed={value === option} key={option} onClick={() => onChange(option)}>{option}</button>)}
  </div>;
}
