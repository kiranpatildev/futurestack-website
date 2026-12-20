export const flow = [
  ['Digitise', 'Scan and track each script.'],
  ['Allocate', 'Assign scripts to examiners.'],
  ['Mark', 'Score each rubric criterion.'],
  ['Moderate', 'Compare marks before confirmation.'],
  ['Process', 'Apply rules and calculate grades.'],
  ['Publish', 'Release approved results.'],
];

export const capabilities = [
  {
    title: 'Evaluate',
    line: 'Keep the rubric beside the answer.',
    highlights: ['Scanned scripts', 'Examiner allocation', 'Criterion scores'],
    more: ['Record marks directly while reading the script.', 'Track progress and manage assignments by examiner.'],
  },
  {
    title: 'Moderate and control',
    line: 'See where two assessments differ.',
    highlights: ['Side-by-side marks', 'Verification', 'Decision history'],
    more: ['Check marks from internal and external assessments.', 'Review differences before confirming marks.'],
  },
  {
    title: 'Rules, your way',
    line: 'Apply the same ordinance across a cohort.',
    highlights: ['Eligibility', 'Grace marks', 'Grade calculation'],
    more: ['Define how each assessment contributes to the result.', 'Set the approval sequence for your institution.'],
  },
  {
    title: 'Results',
    line: 'Take verified marks through to publication.',
    highlights: ['SGPA/CGPA', 'Result approval', 'Publication'],
    more: ['Compile subject marks and calculate grades.', 'Produce a marksheet and grade card for each student.', 'Prepare the exam ledger.'],
  },
  {
    title: 'After results',
    line: 'Keep requests connected to the exam record.',
    highlights: ['Revaluation', 'Photocopy requests', 'Supplementary exams'],
    more: ['Accept applications for revaluation or a photocopy.', 'Manage backlog exams and archive records securely.'],
  },
  {
    title: 'Insight',
    line: 'Move from a cohort to a single student.',
    highlights: ['Result analysis', 'Dashboards', 'MIS reports'],
    more: ['Compare statistics across exams and semesters.', 'Review reports by student or subject.'],
  },
];

export const cycle = [
  {
    phase: 'Before',
    modules: ['Exam forms', 'Subject registration', 'Fees', 'Hall ticket', 'Timetable', 'Question papers'],
    more: [
      'Plan academic dates, exam schedules and centres.',
      'Set up courses, subjects, semesters and exams.',
      'Maintain records for students, faculty and examiners.',
      'Check eligibility, collect exam fees and print hall tickets.',
      'Set, moderate and approve question papers. Generate and distribute them securely.',
    ],
  },
  {
    phase: 'During',
    modules: ['Attendance', 'Seating', 'Invigilation', 'Script tracking', 'Evaluation', 'Moderation'],
    more: [
      'Assign rooms, seats, invigilators and faculty.',
      'Record attendance digitally and identify absentees.',
      'Monitor exams in real time and document incidents or malpractice.',
      'Manage answer books, barcodes and exam documentation.',
    ],
  },
  {
    phase: 'After',
    modules: ['Grade card', 'Ledger', 'Revaluation', 'Photocopy', 'Backlog', 'Archive'],
    more: [
      'Process results, obtain approval and publish marksheets.',
      'Review exam statistics and organise supplementary exams.',
      'Retain exam records in a secure archive.',
    ],
  },
];

export const rollout = [
  'Map your ordinance, grading scheme and approval chain.',
  'Set up rubrics, examiner roles and result rules.',
  'Run one exam or department from scanning to publication.',
  'Bring the remaining departments and exam teams on board.',
];

export const questions = [
  ['Can it run without FutureStack MIS?', 'Yes. You can manage evaluation and results independently.'],
  ['Can we use our own grading scheme and ordinance?', 'Yes. Your institution sets the grading scheme, eligibility rules, grace marks and approvals.'],
  ['Does it cover revaluation, photocopy requests and supplementary exams?', 'Yes. Students can request revaluation or photocopies, and the exam cell can manage both supplementary exams and backlogs.'],
  ['How do answer scripts get into the system?', 'Paper answer books are scanned for on-screen evaluation. Barcodes help the exam cell track scripts.'],
  ['Who can see or change marks?', 'Access depends on the assigned role. Examiners award marks and moderators review them before confirmation.'],
];
