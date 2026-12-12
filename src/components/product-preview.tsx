import type { ReactNode } from 'react';
import type { Product } from '@/data/catalog';
import { assessment, evaluation, mastery, school, tutor } from '@/data/previews';
import { MisDemo } from './mis-demo';

function PreviewFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="preview-frame">
      <div className="preview-bar"><span>{title}</span><span className="sample-label">Sample data</span></div>
      <div className="preview-body">{children}</div>
    </div>
  );
}

function Metrics({ items }: { items: ReadonlyArray<readonly [string, string]> }) {
  return <dl className="preview-metrics">{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

function PreviewRows({ rows }: { rows: ReadonlyArray<readonly [string, string]> }) {
  return <ul className="preview-rows">{rows.map(([label, value]) => <li key={label}><span>{label}</span><span className="row-tag">{value}</span></li>)}</ul>;
}

export function ProductPreview({ slug }: { slug: Product['slug'] }) {
  switch (slug) {
    case 'mis-analytics':
      return <MisDemo />;
    case 'digital-evaluation':
      return <PreviewFrame title="Physics · Script A-1042">
        <div className="evaluation-layout"><blockquote>An object stays at rest unless <mark>an unbalanced force acts on it</mark>. When a bus brakes suddenly, passengers continue to move forward.</blockquote>
          <div><PreviewRows rows={evaluation.criteria} /><p className="evaluation-score">5 / 6</p></div></div>
      </PreviewFrame>;
    case 'intelligent-school':
      return <PreviewFrame title="Class 8B · Today"><Metrics items={school.metrics} /><PreviewRows rows={school.agenda} /></PreviewFrame>;
    case 'student-performance-ai':
      return <PreviewFrame title="Topic mastery · Class 10">
        <table className="mastery-table"><thead><tr><th scope="col">Topic</th>{mastery[0][1].map((_, index) => <th scope="col" key={index}>{index + 1}<span className="sr-only"> (learner)</span></th>)}</tr></thead>
          <tbody>{mastery.map(([topic, scores]) => <tr key={topic}><th scope="row">{topic}</th>{scores.map((score, index) => <td data-level={score} key={index}><span className="sr-only">{score} out of 4</span></td>)}</tr>)}</tbody>
        </table><p className="preview-note">Darker cells indicate stronger mastery.</p>
      </PreviewFrame>;
    case 'ai-assessment':
      return <PreviewFrame title="Biology · Draft paper"><PreviewRows rows={assessment} /><p className="preview-note">Awaiting educator approval</p></PreviewFrame>;
    case 'ai-student-tutor':
      return <PreviewFrame title="Algebra · Tutor session"><ul className="tutor-chat">{tutor.map(([speaker, message]) => <li key={message} data-learner={speaker === 'Learner'}><span>{speaker}</span><p>{message}</p></li>)}</ul></PreviewFrame>;
  }
}
