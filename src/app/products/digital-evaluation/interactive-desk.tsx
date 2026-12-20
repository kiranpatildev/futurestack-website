import { useLayoutEffect, useReducer, useRef } from 'react';
import { Desk, initial, limits, reviewed, stages, sum, type Action, type DeskState } from './desk';
import type { PendingInput } from './demo-loader';

function update(state: DeskState, action: Action): DeskState {
  const { page, marks, published, confirmed } = state;
  function record(change: Partial<DeskState>, announcement: string) {
    return { ...state, ...change, announcement, history: [announcement, ...state.history.slice(0, 3)] };
  }
  switch (action.type) {
    case 'reset':
      return { ...initial, announcement: 'Demo reset. Mark, page 1. Total 16 out of 20.' };
    case 'stage':
      return { ...state, stage: action.index, announcement: stages[action.index] };
    case 'page':
      return { ...state, page: action.index, announcement: `Page ${action.index + 1} of ${marks.length}.` };
    case 'score': {
      const next = marks[page][action.index] + action.delta;
      if (published || next < 0 || next > limits[action.index]) return state;
      const scores = marks.map((row, i) => i !== page ? row : row.map((value, j) => j === action.index ? next : value));
      return record({ marks: scores, saved: false, confirmed: false },
        `Examiner changed Q${page + 1}. Total ${sum(marks.flat())} → ${sum(scores.flat())}/20.${confirmed ? ' Review again.' : ''}`);
    }
    case 'save':
      return record({ saved: true }, `Examiner saved ${sum(marks.flat())}/20. Ready to moderate.`);
    case 'confirm':
      return record({ confirmed: true, saved: true }, `Moderator confirmed ${reviewed}/20. Result approved.`);
    case 'publish':
      return confirmed ? record({ published: true }, 'Exam cell published the result.') : state;
  }
}

export default function InteractiveDesk({ pending }: { pending: PendingInput }) {
  const [state, send] = useReducer(update, initial);
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const buttons = root.current!.querySelectorAll('button');
    if (pending.focus !== undefined) buttons[pending.focus]?.focus({ preventScroll: true });
    for (const index of pending.clicks.splice(0)) buttons[index]?.click();
  }, [pending]);
  return <div ref={root}><Desk state={state} send={send} /></div>;
}
