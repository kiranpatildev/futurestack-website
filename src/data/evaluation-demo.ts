export const script = {
  id: 'A-1042',
  subject: 'Electrical Engineering',
  batch: 'Batch EE-07',
  maxPerQuestion: 5,
  completed: 58,
  assigned: 72,
};

export const scoreDisclaimer = 'Changing a score in this demo leaves the scanned answer sheet unchanged.';

export const scans = [
  {
    asset: 'lighting',
    question: 'Q2(b)',
    title: 'Lighting schemes',
    focus: 'Compare direct and indirect lighting.',
    alt: 'Handwritten comparison of direct and indirect lighting, with two light distribution diagrams.',
    score: 4,
    moderator: 4,
  },
  {
    asset: 'welding',
    question: 'Q3(c)',
    title: 'Electrical welding',
    focus: 'Classify welding methods and label the circuit.',
    alt: 'Handwritten welding classification and a diagram of an electrical welding circuit.',
    score: 5,
    moderator: 4.5,
  },
  {
    asset: 'load',
    question: 'Q4(a–b)',
    title: 'Load equalization',
    focus: 'Explain the purpose and interpret the load diagram.',
    alt: 'Handwritten explanation of load equalization with a labelled graph.',
    score: 3,
    moderator: 3.5,
  },
  {
    asset: 'heating',
    question: 'Q5(e)',
    title: 'Resistance heating',
    focus: 'Explain the construction and operating principle.',
    alt: 'Handwritten notes with a labelled diagram of direct resistance heating.',
    score: 3.5,
    moderator: 3.5,
  },
] as const;

export const marksDistribution = [
  { range: '0–4.5', scripts: 3 },
  { range: '5–8.5', scripts: 8 },
  { range: '9–12.5', scripts: 17 },
  { range: '13–16.5', scripts: 22 },
  { range: '17–20', scripts: 8 },
] as const;

export const formatMarks = (value: number) =>
  Number.isInteger(value) ? String(value) : value.toFixed(1);
