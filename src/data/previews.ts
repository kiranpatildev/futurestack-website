export const institution = {
  metrics: [['Students', '4,218'], ['Attendance', '87%'], ['Reports due', '3']],
  terms: ['Term 1', 'Term 2', 'Term 3', 'Term 4', 'Term 5', 'Term 6'],
  attainment: [42, 56, 53, 72, 76, 91],
  progress: [29, 36, 42, 47, 54, 61],
  activity: [['Semester results · Engineering', 'Published'], ['Accreditation evidence file', 'In review']],
} as const;

export const school = {
  metrics: [['Present', '36'], ['Absent', '3'], ['Notices', '2']],
  agenda: [['09:00 · Mathematics', 'Fractions'], ['10:00 · Science', 'Lab work'], ['11:15 · English', 'Reading'], ['Parent message · Trip consent', '31 replies']],
} as const;

export const evaluation = {
  criteria: [['States the law', '2 / 2'], ['Gives an example', '2 / 2'], ['Explains inertia', '1 / 2'], ['Moderation', 'Pending']],
} as const;

export const mastery = [
  ['Algebra', [4, 2, 3, 4, 1, 4, 3, 2]],
  ['Geometry', [3, 3, 1, 2, 3, 4, 2, 3]],
  ['Trigonometry', [2, 1, 2, 3, 1, 2, 3, 2]],
  ['Statistics', [4, 3, 4, 3, 4, 2, 3, 4]],
  ['Probability', [1, 2, 3, 2, 3, 4, 2, 2]],
] as const;

export const assessment = [
  ['1. Define osmosis.', 'Remember'],
  ['2. Explain why leaves look green.', 'Understand'],
  ['3. Predict the effect of salt water on a cell.', 'Apply'],
  ['4. Compare mitosis and meiosis.', 'Analyse'],
] as const;

export const tutor = [
  ['Learner', 'How do I solve 2x + 6 = 14?'],
  ['Tutor', 'What could you do to both sides of the equation to remove the 6?'],
  ['Learner', 'Subtract 6, so 2x = 8.'],
  ['Tutor', 'Exactly. Now how can you get x on its own?'],
] as const;
