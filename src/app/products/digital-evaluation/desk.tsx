import { Check, ChevronLeft, ChevronRight, Minus, Plus, RotateCcw } from 'lucide-react';
import { memo, type ReactNode } from 'react';
import { marksDistribution, script } from '@/data/evaluation-demo';
import { ScriptSheet } from './script-sheet';

export const stages = ['Mark', 'Moderate', 'Publish'] as const;
export const criteria = [
  ['Circuit diagram', 'Method', 'Current and unit'],
  ['Parallel circuit', 'Calculation', 'Resistance and unit'],
];
export const limits = [3, 5, 2];
export const initial = {
  stage: 0, page: 0, marks: [[3, 3, 2], [2, 4, 2]], saved: false,
  confirmed: false, published: false, history: ['Examiner awarded 16/20.'], announcement: '',
};
export type DeskState = typeof initial;
export type Action =
  | { type: 'stage' | 'page'; index: number }
  | { type: 'score'; index: number; delta: number }
  | { type: 'save' | 'confirm' | 'publish' | 'reset' };
export const sum = (scores: number[]) => scores.reduce((a, b) => a + b, 0);
export const reviewed = 18;
const maximum = 20;
type Send = (action: Action) => void;

function Control({ label, disabled, children, onClick }: {
  label: string; disabled: boolean; children: ReactNode; onClick?: () => void;
}) {
  return <button type="button" className="de-tool" aria-label={label} aria-disabled={disabled}
    onClick={disabled ? undefined : onClick}>{children}</button>;
}

const Viewer = memo(function Viewer({ page, send }: { page: number; send?: Send }) {
  return <div className="de-viewer">
    <div className="de-thumbs" aria-hidden="true">{criteria.map((_, index) =>
      <div key={index} data-current={index === page}><ScriptSheet page={index} miniature /><span>{index + 1}</span></div>)}</div>
    <div className="de-scan">
      <ScriptSheet page={page} />
      <div className="de-pages">
        <Control label="Previous page" disabled={!page} onClick={send && (() => send({ type: 'page', index: page - 1 }))}><ChevronLeft size={18} /></Control>
        <span>Page {page + 1} of {criteria.length}</span>
        <Control label="Next page" disabled={page === criteria.length - 1} onClick={send && (() => send({ type: 'page', index: page + 1 }))}><ChevronRight size={18} /></Control>
      </div>
    </div>
  </div>;
});

const Stepper = memo(function Stepper({ index, label, value, locked, send }: {
  index: number; label: string; value: number; locked: boolean; send?: Send;
}) {
  return <div className="de-stepper">
    <span>{label}</span>
    <Control label={`Decrease ${label}`} disabled={locked || value === 0}
      onClick={send && (() => send({ type: 'score', index, delta: -1 }))}><Minus size={16} /></Control>
    <strong>{value} / {limits[index]}</strong>
    <Control label={`Increase ${label}`} disabled={locked || value === limits[index]}
      onClick={send && (() => send({ type: 'score', index, delta: 1 }))}><Plus size={16} /></Control>
  </div>;
});

function StageAction({ done, label, disabled, onClick }: {
  done: string; label: string; disabled?: boolean; onClick?: () => void;
}) {
  return <button type="button" className="de-action" aria-disabled={!!done || !!disabled}
    onClick={done || disabled ? undefined : onClick}>
    {done && <Check size={16} aria-hidden="true" />}{done || label}
  </button>;
}

const Distribution = memo(function Distribution() {
  return <div className="de-analysis">
    <h3>Marks distribution</h3><p>Sample cohort · {script.completed} scripts</p>
    <ul>{marksDistribution.map(({ range, scripts }) => <li key={range}>
      <span>{range}</span><span aria-hidden="true"><i style={{ width: `${100 * scripts / script.completed}%` }} /></span>
      <strong>{scripts}<span className="sr-only"> scripts</span></strong>
    </li>)}</ul>
  </div>;
});

export function Desk({ state, send }: { state: DeskState; send?: Send }) {
  const { stage, marks, page, history, saved, confirmed, published } = state;
  const total = sum(marks.flat());
  const gap = Math.abs(total - reviewed);

  return <div className="de-desk" data-poster={send ? undefined : ''}>
    <div className="demo-card-header">
      <strong>Script {script.id}</strong>
      <div role="tablist" aria-label="Evaluation stages">
        {stages.map((name, index) => <button type="button" key={name} role="tab" id={`de-tab-${index}`}
          aria-selected={index === stage} aria-controls={`de-stage-${index}`} tabIndex={index === stage ? 0 : -1}
          onClick={send && (() => send({ type: 'stage', index }))}>{name}</button>)}
      </div>
      <span className="demo-sample-badge">Sample data</span>
      <button type="button" className="product-demo-reset" onClick={send && (() => send({ type: 'reset' }))}>
        <RotateCcw size={15} aria-hidden="true" />Reset demo
      </button>
    </div>
    <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{state.announcement}</div>
    {stages.map((name, index) => <div key={name} role="tabpanel" hidden={stage !== index}
      id={`de-stage-${index}`} aria-labelledby={`de-tab-${index}`}>
      {stage === index && (stage === 0 ? <>
        <Viewer page={page} send={send} />
        <div className="de-panel">
          <div className="de-line"><h3>Marking rubric</h3><span className="de-status">{published ? 'Published' : confirmed ? 'Confirmed' : saved ? 'Saved' : 'In progress'}</span></div>
          <p>Question {page + 1} · {page ? 'Parallel' : 'Series'} circuit</p>
          <div className="de-scores">{criteria[page].map((label, i) => <Stepper key={i} index={i} label={label} value={marks[page][i]} locked={published} send={send} />)}</div>
          <div className="de-line"><span>Script total</span><strong className="de-total">{total} / {maximum}</strong></div>
          <StageAction done={confirmed || saved ? 'Marks saved' : ''} label="Save marks" onClick={send && (() => send({ type: 'save' }))} />
        </div>
      </> : stage === 1 ? <>
        <div className="de-analysis">
          <h3>Compare marks</h3><p>Review both scores before confirming the moderator’s mark.</p>
          <div className="de-compare">
            <div>Examiner<strong>{total} / {maximum}</strong></div>
            <div>Moderator<strong>{reviewed} / {maximum}</strong></div>
          </div>
          <span className="de-status">{gap ? `${gap} mark${gap === 1 ? '' : 's'} apart` : 'Marks agree'}</span>
        </div>
        <div className="de-panel"><h3>Audit trail</h3><p>Latest activity first</p>
          <ol>{history.map((item, i) => <li key={i}>{item}</li>)}</ol>
          <StageAction label="Confirm marks" done={confirmed ? 'Marks confirmed' : ''} onClick={() => send?.({ type: 'confirm' })} />
        </div>
      </> : <>
        <Distribution />
        <div className="de-panel">
          <div className="de-line"><h3>Result summary</h3><span className="de-status">{published ? 'Published' : confirmed ? 'Approved' : 'Pending'}</span></div>
          <p>{published ? 'Result published for this sample script.' : confirmed ? 'Ready to publish.' : 'Confirm marks in Moderate to publish.'}</p>
          <dl>{[['Final mark', `${reviewed} / ${maximum}`], ['Grade', 'A+'], ['Semester SGPA', '8.60']].map(([term, value]) =>
            <div key={term}><dt>{term}</dt><dd>{confirmed ? value : '—'}</dd></div>)}</dl>
          <StageAction label="Publish result" done={published ? 'Published' : ''} disabled={!confirmed} onClick={() => send?.({ type: 'publish' })} />
        </div>
      </>)}
    </div>)}
  </div>;
}
