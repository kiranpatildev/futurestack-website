export type Term = 0 | 1;
type Pair<T> = readonly [T, T];
export type Tone = 'blue' | 'green' | 'amber' | 'violet' | 'red';
type Icon =
  | 'students'
  | 'faculty'
  | 'attendance'
  | 'finance'
  | 'reports'
  | 'academic'
  | 'calendar'
  | 'checks'
  | 'files'
  | 'quality';
export type Metric = { label: string; values: Pair<string>; context: string; icon: Icon; tone: Tone };
type Status =
  | 'On track'
  | 'Complete'
  | 'Approved'
  | 'Paid'
  | 'Published'
  | 'Verified'
  | 'Scheduled'
  | 'In review'
  | 'Open'
  | 'Processing'
  | 'Due';
type Row = { name: string; values: Pair<string>; statuses: Pair<Status> };
export type Workspace = { title: string; icon: Icon; column: string; rows: Row[] };
export type Chart = {
  title: string;
  subtitle: string;
  kind: 'bar' | 'line' | 'progress' | 'compare';
  unit: '%' | ' L' | '';
  max: number;
  tone: Tone;
  labels: string[];
  values: Pair<number[]>;
  comparison?: Pair<number[]>;
};
export type Role = {
  label: string;
  name: string;
  designation: string;
  department: string;
  title: string;
  metrics: [Metric, Metric, Metric];
  chart: Chart;
  workspaces: [Workspace, Workspace, Workspace];
  notice: { title: string; text: Pair<string>; workspace: 0 | 1 | 2 };
};

export const institutionName = 'Aarohan Institute of Engineering';
export const academicYear = '2025–26';
export const termLabels = ['Semester I', 'Semester II'] as const;

export const approvalDemo = {
  action: 'Approve request',
  approved: 'Approved',
  confirmation: 'Sample request approved.',
  pending: (count: number) => {
    if (count === 0) return 'All sample requests have been approved.';
    return count === 1 ? '1 sample request awaits review.' : `${count} sample requests await review.`;
  },
} as const;

const metric = (
  label: string,
  values: Pair<string>,
  context: string,
  icon: Icon,
  tone: Tone,
): Metric => ({ label, values, context, icon, tone });
const row = (
  name: string,
  previous: string,
  current: string,
  oldStatus: Status,
  status: Status,
): Row => ({ name, values: [previous, current], statuses: [oldStatus, status] });
const workspace = (title: string, icon: Icon, column: string, rows: Row[]): Workspace => ({
  title,
  icon,
  column,
  rows,
});

export const roles: Role[] = [
  {
    label: 'Principal / Director',
    name: 'Dr. Meera Rao',
    designation: 'Principal & Director',
    department: 'Office of the Principal',
    title: 'Institution overview',
    metrics: [
      metric('Total students', ['4,106', '4,218'], 'Active enrolment', 'students', 'blue'),
      metric('Total faculty', ['208', '214'], 'Across 5 departments', 'faculty', 'violet'),
      metric('Avg. attendance', ['85%', '87%'], 'Institution-wide', 'attendance', 'green'),
    ],
    chart: {
      title: 'Academic performance',
      subtitle: 'Pass rate by department',
      kind: 'bar',
      unit: '%',
      max: 100,
      tone: 'blue',
      labels: ['CSE', 'ECE', 'Mech', 'Civil', 'EEE'],
      values: [
        [89, 85, 81, 79, 84],
        [93, 89, 85, 82, 88],
      ],
    },
    workspaces: [
      workspace('Departments', 'academic', 'Attendance', [
        row('Computer Science', '89%', '92%', 'On track', 'On track'),
        row('Electronics & Communication', '86%', '88%', 'On track', 'On track'),
        row('Mechanical Engineering', '81%', '84%', 'In review', 'On track'),
      ]),
      workspace('Finance', 'finance', 'Amount', [
        row('Tuition fees collected', '₹128 lakh', '₹142 lakh', 'Complete', 'Complete'),
        row('Tuition fees outstanding', '₹26 lakh', '₹18 lakh', 'Open', 'Open'),
        row('Operating expenditure', '₹112 lakh', '₹119 lakh', 'Complete', 'Complete'),
      ]),
      workspace('Approvals', 'checks', 'Reference', [
        row('ECE laboratory procurement', '₹3.2 lakh', '₹4.8 lakh', 'Complete', 'In review'),
        row('Faculty hiring request', '2 posts', '3 posts', 'Complete', 'In review'),
        row('Academic calendar', 'Semester I', 'Semester II', 'Published', 'Published'),
      ]),
    ],
    notice: {
      title: 'Administrative approvals',
      text: [
        'The ECE purchase request and faculty intake were approved.',
        '2 items await review, including an ECE laboratory purchase.',
      ],
      workspace: 2,
    },
  },
  {
    label: 'Head of Department (HOD)',
    name: 'Dr. Arjun Deshmukh',
    designation: 'Head of Department',
    department: 'Computer Science',
    title: 'Department overview',
    metrics: [
      metric('CSE students', ['1,012', '1,046'], 'Active enrolment', 'students', 'blue'),
      metric('Teaching faculty', ['41', '43'], 'Computer Science', 'faculty', 'violet'),
      metric('Avg. attendance', ['89%', '92%'], 'Across CSE sections', 'attendance', 'green'),
    ],
    chart: {
      title: 'Subject performance',
      subtitle: 'Average internal assessment score',
      kind: 'bar',
      unit: '%',
      max: 100,
      tone: 'violet',
      labels: ['DSA', 'DBMS', 'OS', 'Networks'],
      values: [
        [75, 77, 72, 76],
        [82, 86, 77, 80],
      ],
    },
    workspaces: [
      workspace('Teaching plan', 'academic', 'Syllabus covered', [
        row('Data Structures and Algorithms', '71%', '84%', 'On track', 'On track'),
        row('Database Management Systems', '76%', '92%', 'On track', 'On track'),
        row('Operating Systems', '61%', '73%', 'In review', 'On track'),
      ]),
      workspace('Faculty workload', 'faculty', 'Weekly contact hours', [
        row('Prof. Kavita Iyer', '14 hrs', '16 hrs', 'Verified', 'Verified'),
        row('Prof. Nitin Jadhav', '16 hrs', '16 hrs', 'Verified', 'Verified'),
        row('Prof. Sneha Kulkarni', '14 hrs', '18 hrs', 'Verified', 'In review'),
      ]),
      workspace('Academic approvals', 'checks', 'Submission', [
        row('Database lab assessment plan', 'Sem. I plan', 'Sem. II plan', 'Complete', 'In review'),
        row('Operating Systems course file', 'Draft v2', 'Draft v3', 'Complete', 'Open'),
        row('CSE section roster', '6 sections', '6 sections', 'Verified', 'Verified'),
      ]),
    ],
    notice: {
      title: 'Lab assessment plan',
      text: [
        'The Database lab plan was approved.',
        'The Database lab assessment plan is awaiting approval.',
      ],
      workspace: 2,
    },
  },
  {
    label: 'Accountant',
    name: 'Anita Kulkarni',
    designation: 'Senior Accountant',
    department: 'Finance & Accounts',
    title: 'Finance overview',
    metrics: [
      metric('Fees collected', ['₹128L', '₹142L'], 'Indian rupees, lakh', 'finance', 'blue'),
      metric('Outstanding fees', ['₹26L', '₹18L'], 'Indian rupees, lakh', 'reports', 'red'),
      metric('Operating expenses', ['₹112L', '₹119L'], 'Indian rupees, lakh', 'finance', 'amber'),
    ],
    chart: {
      title: 'Collections and expenses',
      subtitle: 'Three-month breakdown in ₹ lakh',
      kind: 'compare',
      unit: ' L',
      max: 60,
      tone: 'blue',
      labels: ['Month 1', 'Month 2', 'Month 3'],
      values: [
        [40, 43, 45],
        [44, 45, 53],
      ],
      comparison: [
        [34, 36, 42],
        [36, 39, 44],
      ],
    },
    workspaces: [
      workspace('Transactions', 'finance', 'Amount', [
        row('Tuition fee batch · CSE', '₹12,40,000', '₹14,80,000', 'Paid', 'Paid'),
        row('Campus utilities', '₹92,440', '₹96,840', 'Paid', 'Paid'),
        row('Student scholarship disbursal', '₹4,50,000', '₹5,10,000', 'Complete', 'Processing'),
      ]),
      workspace('Payroll & vendors', 'faculty', 'Amount', [
        row('Monthly staff payroll', '₹34,24,000', '₹36,40,000', 'Paid', 'Processing'),
        row('Narmada Lab Supplies', '₹1,45,000', '₹2,25,000', 'Paid', 'In review'),
        row('Sahyadri Campus Services', '₹86,500', '₹92,000', 'Paid', 'Due'),
      ]),
      workspace('Financial reports', 'reports', 'Period', [
        row('Fee reconciliation', 'Aug–Oct 2025', 'Jan–Mar 2026', 'Complete', 'In review'),
        row('Operating expense statement', 'Oct 2025', 'Mar 2026', 'Published', 'Published'),
        row('Vendor ageing report', 'Nov 2025', 'Apr 2026', 'Complete', 'Processing'),
      ]),
    ],
    notice: {
      title: 'Vendor payment due',
      text: ['Campus service payments were reconciled.', '₹92,000 is due to Sahyadri Campus Services.'],
      workspace: 1,
    },
  },
  {
    label: 'Faculty',
    name: 'Prof. Kavita Iyer',
    designation: 'Assistant Professor',
    department: 'Computer Science',
    title: 'Teaching dashboard',
    metrics: [
      metric('Assigned subjects', ['2', '3'], 'Across CSE sections', 'academic', 'blue'),
      metric('Class attendance', ['87%', '90%'], 'Across assigned classes', 'attendance', 'green'),
      metric('Marks to submit', ['8', '12'], 'Current assessment batch', 'reports', 'amber'),
    ],
    chart: {
      title: 'Syllabus progress',
      subtitle: 'Units covered in assigned subjects',
      kind: 'progress',
      unit: '%',
      max: 100,
      tone: 'blue',
      labels: ['DSA', 'DBMS', 'Database Lab'],
      values: [
        [72, 82, 0],
        [85, 94, 78],
      ],
    },
    workspaces: [
      workspace('Today’s timetable', 'calendar', 'Time and room', [
        row('Data Structures · CSE A', '09:00 · C204', '09:00 · C204', 'Scheduled', 'Scheduled'),
        row('Database Systems · CSE B', '11:10 · C202', '11:10 · C206', 'Scheduled', 'Scheduled'),
        row('Tutorial / Database Lab', '14:00 · C214', '14:00 · Lab C3', 'Scheduled', 'Scheduled'),
      ]),
      workspace('Attendance', 'attendance', 'Recorded attendance', [
        row('Data Structures · CSE A', '54 / 62', '57 / 62', 'Complete', 'Complete'),
        row('Database Systems · CSE B', '52 / 60', '54 / 60', 'Complete', 'Complete'),
        row('Database Lab · Batch 2', '—', '26 / 30', 'Open', 'Complete'),
      ]),
      workspace('Internal marks', 'reports', 'Marks recorded', [
        row('Data Structures · IA 2', '54 / 62', '50 / 62', 'In review', 'Open'),
        row('Database Systems · IA 2', '60 / 60', '60 / 60', 'Complete', 'Complete'),
        row('Database Lab · Practical 1', '—', '30 / 30', 'Open', 'Complete'),
      ]),
    ],
    notice: {
      title: 'Internal marks due',
      text: [
        '8 Data Structures marks remain to be entered.',
        '12 Data Structures marks remain to be entered.',
      ],
      workspace: 2,
    },
  },
  {
    label: 'Student',
    name: 'Riya Patil',
    designation: 'B.E. Student · CSE24-118',
    department: 'Computer Science · Section A',
    title: 'My learning dashboard',
    metrics: [
      metric('CGPA', ['8.41', '8.58'], 'Cumulative, out of 10', 'academic', 'violet'),
      metric('SGPA', ['8.42', '8.92'], 'This semester, out of 10', 'reports', 'blue'),
      metric('My attendance', ['89%', '92%'], 'Across enrolled subjects', 'attendance', 'green'),
    ],
    chart: {
      title: 'Subject-wise attendance',
      subtitle: 'Classes attended this semester',
      kind: 'progress',
      unit: '%',
      max: 100,
      tone: 'green',
      labels: ['DSA', 'DBMS', 'OS', 'Mathematics'],
      values: [
        [92, 88, 87, 89],
        [96, 94, 86, 92],
      ],
    },
    workspaces: [
      workspace('Weekly timetable', 'calendar', 'Slot', [
        row('Data Structures', 'Mon 09:00 · C204', 'Mon 09:00 · C204', 'Scheduled', 'Scheduled'),
        row('Database Lab', 'Wed 14:00 · Lab C2', 'Wed 14:00 · Lab C3', 'Scheduled', 'Scheduled'),
        row('Mathematics', 'Fri 10:00 · C208', 'Fri 10:00 · C210', 'Scheduled', 'Scheduled'),
      ]),
      workspace('Results & fees', 'academic', 'Result or balance', [
        row('Semester grade sheet', 'SGPA 8.42', 'SGPA 8.92', 'Published', 'Published'),
        row('Semester tuition fee', '₹48,000', '₹48,000', 'Paid', 'Paid'),
        row('Exam fee balance', '₹0', '₹1,250', 'Paid', 'Due'),
      ]),
      workspace('Assignments & exams', 'files', 'Due date', [
        row('Data Structures · Lab 4', '18 Sep 2025', '18 Mar 2026', 'Complete', 'Open'),
        row('DBMS project proposal', '25 Sep 2025', '25 Mar 2026', 'Complete', 'Due'),
        row('Operating Systems exam', '21 Nov 2025', '21 Apr 2026', 'Complete', 'Scheduled'),
      ]),
    ],
    notice: {
      title: 'DBMS project proposal',
      text: [
        'Your proposal was submitted on 25 September.',
        'Your DBMS project proposal is due on 25 March.',
      ],
      workspace: 2,
    },
  },
  {
    label: 'Examination Controller',
    name: 'Dr. Sameer Joshi',
    designation: 'Controller of Examinations',
    department: 'Examination Cell',
    title: 'Examination operations',
    metrics: [
      metric('Registered students', ['3,842', '3,964'], 'Regular and supplementary', 'students', 'blue'),
      metric('Scripts evaluated', ['90%', '79%'], 'All departments', 'reports', 'violet'),
      metric('Moderation cases', ['3', '7'], 'Awaiting decision', 'checks', 'amber'),
    ],
    chart: {
      title: 'Evaluation progress',
      subtitle: 'Share of answer scripts evaluated by week',
      kind: 'line',
      unit: '%',
      max: 100,
      tone: 'violet',
      labels: ['W1', 'W2', 'W3', 'W4'],
      values: [
        [23, 48, 73, 90],
        [18, 39, 61, 79],
      ],
    },
    workspaces: [
      workspace('Exam schedule', 'calendar', 'Session', [
        row('Engineering Mathematics', '18 Nov · Morning', '18 Apr · Morning', 'Complete', 'Scheduled'),
        row('Operating Systems', '21 Nov · Morning', '21 Apr · Morning', 'Complete', 'Scheduled'),
        row('Networks practical', '24 Nov · Lab C1', '24 Apr · Lab C1', 'Complete', 'Scheduled'),
      ]),
      workspace('Evaluation', 'checks', 'Scripts evaluated', [
        row('CSE · Batch 24', '528 / 550', '468 / 550', 'Complete', 'Processing'),
        row('ECE · Batch 24', '389 / 420', '340 / 420', 'Complete', 'Processing'),
        row('Mechanical · Batch 24', '345 / 390', '295 / 390', 'Complete', 'Processing'),
      ]),
      workspace('Moderation & results', 'reports', 'Current state', [
        row('Operating Systems moderation', '2 cases', '4 cases', 'In review', 'In review'),
        row('Mathematics moderation', '1 case', '3 cases', 'In review', 'Open'),
        row(
          'CSE result processing',
          'Approved for release',
          'Provisional batch',
          'Published',
          'Processing',
        ),
      ]),
    ],
    notice: {
      title: 'Moderation cases',
      text: ['3 cases await a decision.', '7 cases await a decision across two subjects.'],
      workspace: 2,
    },
  },
  {
    label: 'Registrar',
    name: 'Priya Menon',
    designation: 'Registrar',
    department: 'Admissions & Student Records',
    title: 'Admissions and records',
    metrics: [
      metric('Applications', ['1,630', '1,784'], 'Admission and transfer intake', 'files', 'blue'),
      metric('Documents verified', ['1,184', '1,316'], 'Unique applicant records', 'checks', 'green'),
      metric('Certificate requests', ['15', '24'], 'Awaiting processing', 'reports', 'amber'),
    ],
    chart: {
      title: 'Applications by stream',
      subtitle: 'Applications received for this intake',
      kind: 'bar',
      unit: '',
      max: 700,
      tone: 'blue',
      labels: ['CSE', 'ECE', 'Mech', 'Civil', 'EEE'],
      values: [
        [540, 350, 280, 230, 230],
        [602, 384, 298, 250, 250],
      ],
    },
    workspaces: [
      workspace('Applications', 'students', 'Reference', [
        row('CSE lateral-entry intake', 'ADM-058', 'ADM-112', 'Complete', 'In review'),
        row('ECE transfer applications', 'ADM-076', 'ADM-134', 'Complete', 'Open'),
        row('Civil admissions roster', '58 admitted', '62 admitted', 'Published', 'Published'),
      ]),
      workspace('Document verification', 'files', 'File', [
        row('CSE enrolment register', 'REG-25-CSE-I', 'REG-25-CSE-II', 'Verified', 'Verified'),
        row('Transfer certificate batch', 'DOC-091', 'DOC-142', 'Verified', 'In review'),
        row('ECE eligibility batch', 'DOC-102', 'DOC-151', 'Verified', 'Processing'),
      ]),
      workspace('Certificates & records', 'reports', 'Requests', [
        row('Bonafide certificates', '8 open', '13 open', 'Open', 'Open'),
        row('Official transcripts', '5 open', '8 open', 'Open', 'In review'),
        row('Migration certificates', '2 open', '3 open', 'Open', 'Processing'),
      ]),
    ],
    notice: {
      title: 'Certificate requests',
      text: [
        '15 student requests are queued.',
        '24 student requests are queued, including 13 bonafide certificates.',
      ],
      workspace: 2,
    },
  },
  {
    label: 'IQAC Coordinator',
    name: 'Dr. Shalini Nair',
    designation: 'IQAC Coordinator',
    department: 'Quality Assurance Cell',
    title: 'Quality and accreditation',
    metrics: [
      metric('Evidence readiness', ['68%', '82%'], 'Verified accreditation items', 'quality', 'violet'),
      metric('Mean CO–PO attainment', ['72%', '78%'], 'Mapped learning outcomes', 'academic', 'blue'),
      metric('Compliance tasks', ['9', '6'], 'Open actions', 'checks', 'amber'),
    ],
    chart: {
      title: 'Accreditation evidence',
      subtitle: 'Verified submissions by department',
      kind: 'progress',
      unit: '%',
      max: 100,
      tone: 'violet',
      labels: ['CSE', 'ECE', 'Mechanical', 'Civil', 'EEE'],
      values: [
        [76, 71, 63, 62, 68],
        [92, 85, 77, 74, 82],
      ],
    },
    workspaces: [
      workspace('CO–PO attainment', 'academic', 'Attainment', [
        row('PO1 · Engineering knowledge', '75%', '82%', 'On track', 'On track'),
        row('PO2 · Problem analysis', '73%', '79%', 'On track', 'On track'),
        row('PO3 · Design and development', '68%', '73%', 'In review', 'In review'),
      ]),
      workspace('NBA & NAAC evidence', 'files', 'Verified items', [
        row('NBA · Course files', '18 / 25', '23 / 25', 'Processing', 'Processing'),
        row('NAAC · Curriculum evidence', '12 / 20', '16 / 20', 'Processing', 'In review'),
        row('NAAC · Stakeholder feedback', '9 / 12', '12 / 12', 'In review', 'Verified'),
      ]),
      workspace('Compliance', 'checks', 'Open actions', [
        row('Department audit follow-up', '4 open', '3 open', 'Open', 'In review'),
        row('Outcome mapping review', '3 open', '2 open', 'In review', 'In review'),
        row('Feedback action report', '2 open', '1 open', 'Open', 'Due'),
      ]),
    ],
    notice: {
      title: 'Evidence review',
      text: [
        'Curriculum evidence has 12 of 20 items verified.',
        '4 NAAC curriculum evidence items remain to be verified.',
      ],
      workspace: 1,
    },
  },
];

export const statusTone: Record<Status, Tone> = {
  'On track': 'green',
  Complete: 'green',
  Approved: 'green',
  Paid: 'green',
  Published: 'green',
  Verified: 'green',
  Scheduled: 'blue',
  'In review': 'amber',
  Open: 'amber',
  Processing: 'violet',
  Due: 'red',
};
