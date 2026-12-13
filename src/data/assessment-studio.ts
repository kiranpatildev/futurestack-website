export const subjects = ['Biology', 'Mathematics'] as const;
export const formats = ['Quick check', 'Unit test'] as const;
export type Subject = (typeof subjects)[number];
export type Format = (typeof formats)[number];

type Question = {
  prompt: string;
  marks: number;
  taxonomy: string;
  difficulty: 'Foundational' | 'Applied' | 'Stretch';
  outcome: string;
  topic: string;
};

export const questionBanks: Record<Subject, {
  unit: string;
  questions: readonly Question[];
  response: string;
  rubric: readonly { criterion: string; marks: number; suggested: boolean }[];
}> = {
  Biology: {
    unit: 'Cell biology',
    questions: [
      { prompt: 'Define osmosis and identify the role of the selectively permeable membrane.', marks: 4, taxonomy: 'Understand', difficulty: 'Foundational', outcome: 'BIO.1', topic: 'Membranes' },
      { prompt: 'Predict what happens to a potato strip in concentrated salt water. Explain the direction of water movement.', marks: 8, taxonomy: 'Apply', difficulty: 'Applied', outcome: 'BIO.2', topic: 'Water transport' },
      { prompt: 'Describe two changes that occur as a cell prepares to divide.', marks: 4, taxonomy: 'Understand', difficulty: 'Foundational', outcome: 'BIO.3', topic: 'Cell division' },
      { prompt: 'Design a fair test of how salt concentration affects the mass of potato strips. Identify the variables you would control.', marks: 8, taxonomy: 'Create', difficulty: 'Stretch', outcome: 'BIO.2', topic: 'Water transport' },
    ],
    response: 'The strip becomes softer and loses mass. Water goes out of its cells into the salt solution.',
    rubric: [
      { criterion: 'Predicts loss of mass', marks: 2, suggested: true },
      { criterion: 'Identifies the direction of water movement', marks: 3, suggested: true },
      { criterion: 'Explains the gradient across the membrane', marks: 3, suggested: false },
    ],
  },
  Mathematics: {
    unit: 'Linear algebra',
    questions: [
      { prompt: 'Simplify 3(2x − 4) + x. Show how you combine like terms.', marks: 4, taxonomy: 'Apply', difficulty: 'Foundational', outcome: 'MAT.1', topic: 'Expressions' },
      { prompt: 'Solve 4x + 3 = 2x + 15. Show each inverse operation and verify the solution by substitution.', marks: 8, taxonomy: 'Apply', difficulty: 'Applied', outcome: 'MAT.2', topic: 'Equations' },
      { prompt: 'Explain why adding the same expression to both sides preserves equality.', marks: 4, taxonomy: 'Understand', difficulty: 'Foundational', outcome: 'MAT.2', topic: 'Equations' },
      { prompt: 'Write and solve an equation for two consecutive integers whose sum is 55. Justify your answer.', marks: 8, taxonomy: 'Create', difficulty: 'Stretch', outcome: 'MAT.3', topic: 'Modelling' },
    ],
    response: 'I subtract 2x and get 2x + 3 = 15. Subtract 3, then divide by 2. So x = 6.',
    rubric: [
      { criterion: 'Collects variable terms on one side', marks: 2, suggested: true },
      { criterion: 'Isolates x using valid inverse operations', marks: 3, suggested: true },
      { criterion: 'Checks the result by substitution', marks: 3, suggested: false },
    ],
  },
};
