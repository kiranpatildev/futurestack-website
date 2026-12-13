'use client';

import { Check, FileText, Layers3, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { formats, questionBanks, subjects, type Format, type Subject } from '@/data/assessment-studio';
import { DemoChoices, DemoFrame, type DemoProps } from './frame';
import './assessment.css';

const views = ['Question paper', 'Blueprint', 'Evaluate response'] as const;
const difficulties = ['Foundational', 'Applied', 'Stretch'] as const;

export default function AssessmentDemo({ expanded }: DemoProps) {
  const [subject, setSubject] = useState<Subject>('Biology');
  const [format, setFormat] = useState<Format>('Quick check');
  const [paper, setPaper] = useState<{ subject: Subject; format: Format }>({ subject, format });
  const [view, setView] = useState<(typeof views)[number]>('Question paper');
  const [status, setStatus] = useState('Sample draft');
  const [reviewed, setReviewed] = useState(false);
  const [criteria, setCriteria] = useState(questionBanks.Biology.rubric.map(item => item.suggested));
  const bank = questionBanks[paper.subject];
  const questions = bank.questions.slice(0, paper.format === 'Quick check' ? 2 : 4);
  const marks = questions.reduce((total, question) => total + question.marks, 0);
  const awarded = bank.rubric.reduce((total, criterion, i) => total + (criteria[i] ? criterion.marks : 0), 0);

  function generate() {
    setPaper({ subject, format });
    setCriteria(questionBanks[subject].rubric.map(item => item.suggested));
    setReviewed(false);
    setView('Question paper');
    setStatus('Draft generated');
  }

  return <DemoFrame theme="assessment" expanded={expanded} name="AI Assessment" context="Faculty assessment studio" icon={<Layers3 size={18} aria-hidden="true" />}>
    <div className="live-body assessment-studio">
      <section className="assessment-config" aria-label="Assessment configuration">
        <p className="live-kicker">Configure a sample paper</p>
        <label>Subject<select value={subject} onChange={(e) => setSubject(e.target.value as Subject)}>{subjects.map(item => <option key={item}>{item}</option>)}</select></label>
        {expanded && <label>Format<select value={format} onChange={(e) => setFormat(e.target.value as Format)}>{formats.map(item => <option key={item}>{item}</option>)}</select></label>}
        <button type="button" className="live-action" data-primary="true" onClick={generate}><Sparkles size={14} aria-hidden="true" /> Generate paper</button>
        {expanded && <p className="live-muted assessment-config-note">Draft questions come from a predefined sample bank. Faculty can review the paper and adjust the suggested marking rubric.</p>}
      </section>
      <div className="assessment-work">
        {expanded && <div className="assessment-views"><DemoChoices label="Assessment workspace" options={views} value={view} onChange={setView} /></div>}
        {view === 'Question paper' && <section className="assessment-paper" aria-label="Generated question paper">
          <div className="assessment-paper-meta"><span><FileText size={14} aria-hidden="true" /> {paper.format}</span><span className="live-badge" role="status">{status}</span></div>
          <h3 className="assessment-title">{paper.subject}</h3>
          <p className="live-muted">{bank.unit} · {marks} marks · {marks * 2} minutes</p>
          <ol className="assessment-questions">{questions.map(({ prompt, marks: questionMarks, taxonomy }) => <li key={prompt}>
            <div>{prompt}<small>{taxonomy}</small></div><strong>{questionMarks} <span>marks</span></strong>
          </li>)}</ol>
          {expanded && <button type="button" className="live-action" onClick={() => setStatus('Faculty approved')} disabled={status === 'Faculty approved'}><Check size={15} aria-hidden="true" /> {status === 'Faculty approved' ? 'Paper approved' : 'Approve paper'}</button>}
        </section>}
        {view === 'Blueprint' && <section className="assessment-paper assessment-blueprint" aria-label="Assessment blueprint">
          <p className="live-kicker">Validation</p><h3 className="live-title">Coverage by design</h3>
          <p className="live-muted">{marks} marks across {new Set(questions.map(item => item.topic)).size} syllabus topics</p>
          <div className="assessment-distribution" aria-label="Marks by difficulty">
            {difficulties.map((level) => {
              const levelMarks = questions.filter((item) => item.difficulty === level).reduce((sum, item) => sum + item.marks, 0);
              return <div key={level}><span>{level}</span><meter min={0} max={marks} value={levelMarks} aria-label={`${level} marks`} /><b>{levelMarks}</b></div>;
            })}
          </div>
          <ol className="assessment-mapping">{questions.map(({ topic, taxonomy, outcome }, i) => <li key={`${outcome}-${i}`}><b>Q{i + 1} · {topic}</b><span>{outcome} · {taxonomy}</span></li>)}</ol>
        </section>}
        {view === 'Evaluate response' && <section className="assessment-paper assessment-review" aria-label="Sample response review">
          <p className="live-kicker">Question 02 · Sample response</p><h3 className="live-title">Review suggested marks</h3>
          <p className="assessment-prompt">{bank.questions[1].prompt}</p>
          <blockquote>{bank.response}</blockquote>
          <fieldset><legend>Faculty rubric</legend>
            {bank.rubric.map(({ criterion, marks: criterionMarks }, index) => <label key={criterion}>
              <input type="checkbox" checked={criteria[index]} onChange={e => {
                const checked = e.target.checked;
                setCriteria(current => current.map((value, i) => i === index ? checked : value));
                setReviewed(false);
              }} />
              <span>{criterion}</span><b>{criterionMarks}</b>
            </label>)}
          </fieldset>
          <div className="assessment-review-footer"><output aria-live="polite">{reviewed ? 'Faculty confirmed' : 'Marks to review'} · {awarded} / 8</output>
            <button type="button" className="live-action" data-primary="true" onClick={() => setReviewed(true)} disabled={reviewed}>Confirm marks</button></div>
        </section>}
      </div>
    </div>
  </DemoFrame>;
}
