'use client';

import { ArrowRight, BookOpen, Check, Lightbulb, RotateCcw } from 'lucide-react';
import { useRef, useState } from 'react';
import { DemoChoices, DemoFrame, type DemoProps } from './frame';
import './tutor.css';

const styles = ['Balance diagram', 'Written steps'] as const;
const problems = [
  { coefficient: 2, offset: 6, total: 14 },
  { coefficient: 2, offset: 4, total: 14 },
  { coefficient: 3, offset: 5, total: 26 },
] as const;

function Balance({ coefficient, offset, total }: { coefficient: number; offset: number; total: number }) {
  return <svg className="tutor-balance" viewBox="0 0 420 175" aria-hidden="true">
    <path className="tutor-guide" d="M47 132H373 M210 27v117" />
    <path className="tutor-beam" d="M102 58H318 M210 58v68 M188 126h44" />
    <circle cx="210" cy="58" r="7" className="tutor-pivot" />
    <path className="tutor-wire" d="M102 60 47 108h110L102 60M318 60l-55 48h110l-55-48" />
    <path className="tutor-pan" d="M41 108h122q-7 15-23 15H64q-16 0-23-15ZM257 108h122q-7 15-23 15h-76q-16 0-23-15Z" />
    <rect x={offset ? 57 : 76} y="79" width="52" height="28" rx="5" className="tutor-variable" />
    <text x={offset ? 83 : 102} y="98" className="tutor-variable-label">{coefficient === 1 ? 'x' : `${coefficient}x`}</text>
    {offset > 0 && <><rect x="114" y="84" width="33" height="23" rx="4" className="tutor-constant" /><text x="130.5" y="101">{offset}</text></>}
    <rect x="293" y="79" width="50" height="28" rx="5" className="tutor-constant" />
    <text x="318" y="98">{total}</text>
    <text x="102" y="150" className="tutor-side-label">LEFT SIDE</text><text x="318" y="150" className="tutor-side-label">RIGHT SIDE</text>
  </svg>;
}

export default function TutorDemo({ expanded }: DemoProps) {
  const [style, setStyle] = useState<(typeof styles)[number]>('Balance diagram');
  const [problemIndex, setProblemIndex] = useState(0);
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [hint, setHint] = useState(false);
  const [neededHelp, setNeededHelp] = useState(false);
  const prompt = useRef<HTMLHeadingElement>(null);
  const continueButton = useRef<HTMLButtonElement>(null);
  const { coefficient, offset, total } = problems[problemIndex];
  const solution = (total - offset) / coefficient;
  const correctIndex = step === 0 ? 1 : 0;
  const correct = answer === correctIndex;
  const complete = step === 2;
  const diagramStep = step + (correct ? 1 : 0);
  const visual = diagramStep === 0 ? { coefficient, offset, total }
    : diagramStep === 1 ? { coefficient, offset: 0, total: total - offset }
      : { coefficient: 1, offset: 0, total: solution };
  const equation = `${visual.coefficient === 1 ? '' : visual.coefficient}x${visual.offset ? ` + ${visual.offset}` : ''} = ${visual.total}`;
  const choices = step === 0
    ? [`Subtract ${offset} on the left only`, `Subtract ${offset} from both sides`, `Add ${offset} to both sides`]
    : [`x = ${solution}`, `x = ${total - offset}`, `x = ${solution + coefficient}`];

  function choose(index: number) {
    setAnswer(index);
    if (index !== correctIndex) setNeededHelp(true);
    else requestAnimationFrame(() => continueButton.current?.focus({ preventScroll: true }));
  }

  function reset(index: number) {
    setProblemIndex(index);
    setStep(0);
    setAnswer(null);
    setHint(false);
    setNeededHelp(false);
    requestAnimationFrame(() => prompt.current?.focus({ preventScroll: true }));
  }

  function advance() {
    setStep(step + 1);
    setAnswer(null);
    setHint(false);
    requestAnimationFrame(() => prompt.current?.focus({ preventScroll: true }));
  }

  return <DemoFrame theme="tutor" expanded={expanded} name="AI Student Tutor" context="Guided algebra · Linear equations" icon={<BookOpen size={19} aria-hidden="true" />}>
    <div className="live-body tutor-session">
      <section className="tutor-lesson">
        <div className="tutor-lesson-intro"><div><p className="live-kicker">Learn by doing</p><h3 className="live-title">Keep it balanced.</h3></div>
          <DemoChoices label="Explanation style" options={styles} value={style} onChange={setStyle} />
        </div>
        <div className="tutor-board">
          <strong aria-label={`Current equation: ${equation}`}>{equation}</strong>
          {style === 'Balance diagram' ? <Balance {...visual} /> : <div className="tutor-written">
            <p>{diagramStep === 0 ? 'The two sides are equal. To keep them equal, do the same thing to both sides.' : diagramStep === 1 ? `Now the variable term stands alone. Share both sides into ${coefficient} equal groups to find one x.` : `Check the result: ${coefficient} × ${solution} + ${offset} is ${total}.`}</p>
          </div>}
        </div>
        {expanded && <div className="tutor-mastery"><p>Lesson progress</p><progress value={Math.min(diagramStep, 2)} max={2} aria-label="Solution steps completed" /><b>{Math.min(diagramStep, 2)} of 2 steps</b></div>}
      </section>
      <section className="tutor-practice" aria-label="Guided practice">
        <p className="live-kicker">{complete ? 'Worked example' : `Practice · Step ${step + 1} of 2`}</p>
        <h4 ref={prompt} tabIndex={-1}>{complete ? 'You kept both sides equal.' : step === 0 ? 'How can you remove the constant?' : 'What is the value of x?'}</h4>
        {complete ? <div className="tutor-feedback" role="status"><Check size={17} aria-hidden="true" /><span>{coefficient} × {solution} + {offset} = {total}. Your solution checks out.</span></div>
          : <div className="tutor-options" role="group" aria-label="Choose an answer">{choices.map((choice, index) => <button key={choice} type="button" aria-pressed={answer === index} disabled={correct} data-result={answer === index ? (correct ? 'right' : 'retry') : undefined} onClick={() => choose(index)}>
            <span className="tutor-choice-id">{['A', 'B', 'C'][index]}</span><span>{choice}</span>{answer === index && correct && <Check size={15} aria-hidden="true" />}
          </button>)}</div>}
        {!complete && <div className="tutor-response" aria-live="polite">
          {answer !== null && <p className="tutor-feedback" data-retry={!correct}>{correct ? (step === 0 ? `Exactly. Both sides lost ${offset}, so they are still equal.` : `Correct. Dividing both sides by ${coefficient} leaves x = ${solution}.`) : step === 0 ? 'Try an operation that removes the constant and keeps both sides equal.' : `There are ${coefficient} copies of x. Divide the total by ${coefficient} to find one.`}</p>}
          {hint && !correct && <p className="tutor-hint">{step === 0 ? `The opposite of adding ${offset} is subtracting it. Apply that to both sides.` : `Think of ${total - offset} as ${coefficient} equal groups. What is in one group?`}</p>}
        </div>}
        <div className="tutor-actions">
          {complete && expanded && problemIndex === 0 && <button type="button" className="live-action" data-primary="true" onClick={() => reset(neededHelp ? 1 : 2)}>Try another problem <ArrowRight size={15} aria-hidden="true" /></button>}
          {complete && <button type="button" className="live-action" onClick={() => reset(0)}><RotateCcw size={14} aria-hidden="true" /> Restart lesson</button>}
          {!complete && !correct && <button type="button" className="live-action" aria-expanded={hint} onClick={() => { setHint(!hint); setNeededHelp(true); }}><Lightbulb size={15} aria-hidden="true" /> {hint ? 'Hide hint' : 'Get a hint'}</button>}
          {!complete && correct && <button ref={continueButton} type="button" className="live-action" data-primary="true" onClick={advance}>
            {step === 0 ? 'Next step' : 'Finish example'} <ArrowRight size={15} aria-hidden="true" />
          </button>}
        </div>
      </section>
    </div>
  </DemoFrame>;
}
