'use client';

import { ArrowRight, BrainCircuit, ChevronRight, Search } from 'lucide-react';
import { useState } from 'react';
import { DemoChoices, DemoFrame, type DemoProps } from './frame';
import './performance.css';

const names = ['Maya Sen', 'Arjun Rao'] as const;
const topics = ['Signed numbers', 'Equivalent expressions', 'Linear equations'] as const;
const profiles = {
  'Maya Sen': {
    attendance: 96, checkpoints: [78, 76, 72, 61, 63, 66], correct: [8, 4, 6], priority: 1,
    evidence: ['Correctly located negative values and ordered integers.', 'Lost a negative sign when distributing across brackets in 4 of 6 missed items.', 'Solved one-step equations consistently. Errors appeared once brackets were introduced.'],
  },
  'Arjun Rao': {
    attendance: 88, checkpoints: [62, 66, 64, 71, 74, 77], correct: [5, 8, 9], priority: 0,
    evidence: ['Correctly ordered integers but reversed the sign in 3 subtraction items.', 'Expanded and simplified familiar expressions with only occasional arithmetic slips.', 'Solved both one-step and two-step equations in the latest check.'],
  },
} as const;
const practice = [
  'Use a number line to rehearse subtracting a negative. Follow with five mixed-sign examples.',
  'Use an area model to distribute a negative factor. Check five bracket expressions before the next algebra lesson.',
  'Compare each operation on both sides of an equation, then try five two-step problems.',
];

function Checkpoints({ scores }: { scores: readonly number[] }) {
  const yForScore = (score: number) => 98 - (score - 40) * 1.4;
  const points = scores.map((score, i) => [33 + i * 50.8, yForScore(score)]);
  const line = points.map((point) => point.join(',')).join(' ');
  return <svg className="performance-chart" viewBox="0 0 300 114" role="img" aria-label={`Six maths checkpoint scores: ${scores.join(', ')} percent`}>
    {[100, 80, 60, 40].map((score) => <g key={score}>
      <text x="26" y={yForScore(score) + 3}>{score}%</text><path d={`M33 ${yForScore(score)}H287`} className="performance-gridline" />
    </g>)}
    <polygon points={`33,98 ${line} 287,98`} className="performance-area" />
    <polyline points={line} className="performance-line" />
    {points.map(([x, y]) => <circle key={x} cx={x} cy={y} r={3.5} />)}
  </svg>;
}

export default function PerformanceDemo({ expanded }: DemoProps) {
  const [student, setStudent] = useState<(typeof names)[number]>(names[0]);
  const [topic, setTopic] = useState<number>(profiles[names[0]].priority);
  const [showPlan, setShowPlan] = useState(false);
  const [scenario, setScenario] = useState(false);
  const profile = profiles[student];
  const mastery = profile.correct[topic] * 10;

  function selectTopic(index: number) {
    setTopic(index);
    setShowPlan(false);
    setScenario(false);
  }

  return <DemoFrame theme="performance" expanded={expanded} name="Student Performance AI" context="Learning support · Class 8B" icon={<BrainCircuit size={19} aria-hidden="true" />}>
    <div className="live-body performance-body">
      <div className="performance-profile">
        <div><p className="live-kicker">Select a learner</p><h3 className="live-title">Learning profile</h3></div>
        <DemoChoices label="Select a learner" options={names} value={student} onChange={(name) => { setStudent(name); selectTopic(profiles[name].priority); }} />
      </div>
      <div className="performance-grid">
        <section className="performance-trajectory" aria-label={`${student}’s maths checkpoint trajectory`}>
          <p className="performance-kicker">Maths trajectory</p>
          <strong>{profile.checkpoints.at(-1)}<span>%</span></strong>
          <p>Latest checkpoint</p>
          <Checkpoints scores={profile.checkpoints} />
          <div className="performance-chart-labels"><span>Checkpoint 01</span><span>Checkpoint 06</span></div>
          {expanded && <div className="performance-attendance"><span>Term attendance</span><b>{profile.attendance}%</b></div>}
        </section>
        <section className="performance-analysis" aria-label="Concept evidence">
          <p className="live-kicker">Trace a learning gap</p>
          <div className="performance-topics" role="group" aria-label="Concept sequence">
            {topics.map((name, i) => <button type="button" key={name} aria-pressed={i === topic} onClick={() => selectTopic(i)} className="performance-topic">
              <span className="performance-topic-node">{i + 1}</span>
              <span>{name}{i === profile.priority && <small>Support priority</small>}</span>
              <b>{profile.correct[i] * 10}%</b><ChevronRight size={13} aria-hidden="true" />
            </button>)}
          </div>
          <div className="performance-evidence" aria-live="polite">
            <h4><Search size={14} aria-hidden="true" /> Evidence · {profile.correct[topic]} of 10 correct</h4>
            <p>{profile.evidence[topic]}</p>
          </div>
          <button className="live-action" type="button" aria-expanded={showPlan} onClick={() => setShowPlan(!showPlan)}>
            {showPlan ? 'Hide support plan' : 'See support plan'} <ArrowRight size={15} aria-hidden="true" />
          </button>
          {showPlan && <p className="performance-plan">{practice[topic]}</p>}
        </section>
      </div>
      {expanded && <section className="performance-scenario" aria-labelledby="scenario-heading">
        <div><p className="live-kicker">Illustrative scenario</p><h4 id="scenario-heading">Recheck {topics[topic].toLowerCase()}</h4>
          <p className="live-muted">Explore what up to two more correct answers on a similar 10-item check would look like. This scenario is for discussion with a teacher.</p></div>
        <div className="performance-result">
          <output aria-live="polite">{mastery}%{scenario ? ` → ${Math.min(mastery + 20, 100)}%` : ''}</output>
          <button type="button" className="live-action" data-primary="true" aria-pressed={scenario} onClick={() => setScenario(!scenario)}>{scenario ? 'Reset scenario' : 'Simulate a recheck'}</button>
        </div>
      </section>}
    </div>
  </DemoFrame>;
}
