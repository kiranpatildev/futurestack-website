import leadTopics from '../../shared/lead-topics.json';

export const products = [
  {
    slug: 'mis-analytics', name: leadTopics['mis-analytics'], icon: 'analytics',
    headline: 'See your institution clearly.',
    description: 'Bring academic, administrative and financial work into one management platform.',
    capabilities: ['Academic, administrative and financial operations', 'Institution-wide reporting and analytics', 'Attendance, results and accreditation reporting'],
  },
  {
    slug: 'digital-evaluation', name: leadTopics['digital-evaluation'], icon: 'evaluation',
    headline: 'Make marking easier to review.',
    description: 'Move evaluation on-screen with rubrics, moderation and an audit trail for decisions.',
    capabilities: ['On-screen marking', 'Rubric-based scoring', 'Moderation and audit trails'],
  },
  {
    slug: 'intelligent-school', name: leadTopics['intelligent-school'], icon: 'school',
    headline: 'Connect the moving parts of a school day.',
    description: 'Bring school administration, classrooms and parent communication together.',
    capabilities: ['School administration and attendance', 'Classroom schedules and notices', 'Parent communication'],
  },
  {
    slug: 'student-performance-ai', name: leadTopics['student-performance-ai'], icon: 'performance',
    headline: 'See where support is needed, sooner.',
    description: 'Make learning gaps easier to spot so teachers can decide where to focus next.',
    capabilities: ['Topic-level mastery insights', 'Visibility into learning gaps', 'Teacher-led decisions on next steps'],
  },
  {
    slug: 'ai-assessment', name: leadTopics['ai-assessment'], icon: 'assessment',
    headline: 'Better questions, reviewed by educators.',
    description: 'Draft curriculum-aligned papers with AI and give educators the final say.',
    capabilities: ['AI-assisted question drafting', 'Curriculum-aligned papers', 'Educator review and approval'],
  },
  {
    slug: 'ai-student-tutor', name: leadTopics['ai-student-tutor'], icon: 'tutor',
    headline: 'Help learners find their next step.',
    description: 'Give students step-by-step guidance that supports classroom teaching.',
    capabilities: ['Guided problem-solving', 'Step-by-step prompts', 'Practice alongside classroom instruction'],
  },
] as const;

export const solutions = [
  {
    slug: 'custom-software', name: leadTopics['custom-software'], icon: 'software',
    headline: 'Software shaped around your work.',
    description: 'Build new applications or modernise the systems your team already depends on.',
    capabilities: ['Custom applications', 'ERP and management information systems', 'Legacy modernisation'],
  },
  {
    slug: 'artificial-intelligence', name: leadTopics['artificial-intelligence'], icon: 'intelligence',
    headline: 'Put AI to work where it helps.',
    description: 'Use AI and workflow automation where they fit, with human review built into the process.',
    capabilities: ['Applied AI solutions', 'Workflow automation', 'Human review'],
  },
  {
    slug: 'data-analytics', name: leadTopics['data-analytics'], icon: 'data',
    headline: 'Make your data easier to act on.',
    description: 'Connect the information your organisation relies on and turn it into clear reporting.',
    capabilities: ['Data engineering', 'Business intelligence', 'Reporting'],
  },
  {
    slug: 'cloud-integrations', name: leadTopics['cloud-integrations'], icon: 'cloud',
    headline: 'Connect the systems your teams rely on.',
    description: 'Build the infrastructure and integrations that help systems run and share information.',
    capabilities: ['Cloud infrastructure', 'APIs and systems integration', 'Deployment and support'],
  },
] as const;

export const principles = [
  ['Start with the problem', 'Understand what people need to accomplish before choosing what to build.'],
  ['Use AI with intention', 'Apply AI where it adds value and give people a clear role in reviewing its work.'],
  ['Build for reliability', 'Design for security, maintainability and growth from the start.'],
  ['Keep people at the centre', 'Make products intuitive, accessible and useful in everyday work.'],
] as const;

export type Product = (typeof products)[number];
export type Solution = (typeof solutions)[number];

export const sampleDataLabel = 'Sample data';
export const productDemoDisclaimer = 'A simplified preview using sample data. The live product is configured around how your institution works.';

export const demoExplorer = { label: 'Try the demos', href: '/#products' } as const;
export const walkthrough = {
  label: 'Book a walkthrough',
  prompt: 'Want to see this with your own workflow?',
  supportingLine: 'Tell us how your team works and what you’d like to see in the walkthrough.',
  submit: 'Send walkthrough request',
  contactDescription: 'Talk to FutureStack about an education product, arrange a walkthrough, or discuss a custom technology project.',
} as const;

export const demoControls = {
  reset: 'Reset demo',
  announcements: ['Demo restored to its starting state.', 'Demo reset.'] as const,
  hints: {
    'mis-analytics': 'Switch roles, open a department, or approve a request.',
    'digital-evaluation': 'Turn the pages, adjust marks, or switch to moderation.',
    'intelligent-school': 'Record attendance as a teacher, then switch roles to see the update.',
    'student-performance-ai': 'Choose a learner, select a topic, or open a support plan.',
    'ai-assessment': 'Choose a subject and generate a sample paper.',
    'ai-student-tutor': 'Pick an answer, ask for a hint, or move to the next step.',
  } satisfies Record<Product['slug'], string>,
} as const;

const confirmProductDetail = 'TODO: confirm';

export const productTrustTopics = [
  {
    id: 'hosting', label: 'Data hosting',
    detail: confirmProductDetail,
    question: 'Ask about hosting locations and data residency for your institution.',
  },
  {
    id: 'access', label: 'Role-based access',
    detail: confirmProductDetail,
    question: 'Check which permissions apply to the people using the product.',
  },
  {
    id: 'audit', label: 'Audit trail',
    detail: confirmProductDetail,
    question: 'Confirm which actions can be recorded and how staff can review them.',
  },
  {
    id: 'privacy', label: 'Privacy and data protection',
    detail: confirmProductDetail,
    question: 'Discuss how product data is handled, retained and deleted. Our privacy notice covers website enquiries and demo requests.',
  },
] as const;

export const productPrivacyLink = { label: 'Website privacy notice', href: '/privacy/' } as const;

export const productContextHeadings = {
  outcomes: 'Key outcomes',
  audience: 'Who it’s for',
  trust: 'Data and oversight',
  rollout: 'How we get you live',
} as const;

export const productRollout = [
  { title: 'Discovery', description: 'Map your current workflow and agree on what should improve.' },
  { title: 'Configuration', description: 'Set up the workflow around your institution’s needs.' },
  { title: 'Pilot', description: 'Try the workflow with a small group and use their feedback to refine it.' },
  { title: 'Rollout', description: 'Introduce it to the wider team and plan what support they need.' },
] as const;

type TrustTopic = (typeof productTrustTopics)[number]['id'];
type ProductContext = { audience: string; outcomes: readonly string[]; trust?: Partial<Record<TrustTopic, string>> };

export const productContext: Record<Product['slug'], ProductContext> = {
  'mis-analytics': {
    audience: 'Institution leaders, department teams and finance staff.',
    outcomes: [
      'Bring academic, administrative and financial work into one view.',
      'See attendance and academic performance across departments.',
      'Find pending requests and review their status.',
    ],
    trust: { access: 'The preview shows separate workspaces for staff roles, including principals, department heads and finance teams.' },
  },
  'digital-evaluation': {
    audience: 'Examiners and moderation teams reviewing written assessments.',
    outcomes: [
      'Mark scanned answers against a shared rubric.',
      'Compare examiner and moderator marks before confirming a result.',
      'See which scripts are evaluated and review the distribution of marks.',
    ],
    trust: { audit: 'Digital Evaluation includes an audit trail for marking decisions made during evaluation and moderation.' },
  },
  'intelligent-school': {
    audience: 'School administrators, teachers, families and students.',
    outcomes: [
      'Record attendance in the classroom and share the update with families.',
      'Give school staff a class-level view of attendance.',
      'Keep schedules, assignments and notices visible across the school day.',
    ],
    trust: { access: 'The preview shows separate views for administrators, teachers, parents and students.' },
  },
  'student-performance-ai': {
    audience: 'Teachers deciding where students need more support.',
    outcomes: [
      'Spot the topics a learner is struggling with.',
      'Review the evidence behind a learning gap.',
      'Choose a follow-up activity and consider what a recheck could show.',
    ],
  },
  'ai-assessment': {
    audience: 'Educators preparing assessments or reviewing marks.',
    outcomes: [
      'Start with a draft paper drawn from curriculum topics.',
      'Check coverage and difficulty against the assessment blueprint.',
      'Review suggested marks and confirm them as an educator.',
    ],
  },
  'ai-student-tutor': {
    audience: 'Students practising what they learn in class.',
    outcomes: [
      'Work through a problem one step at a time.',
      'Ask for a hint when the next step is unclear.',
      'Use feedback on each answer to decide what to try next.',
    ],
  },
};

export function productTrustDescription(topic: (typeof productTrustTopics)[number], slug: Product['slug']) {
  const detail = productContext[slug].trust?.[topic.id] ?? topic.detail;
  return detail === confirmProductDetail ? topic.question : detail;
}

export const productHref = (slug: string) => `/products/${slug}/`;
export const solutionHref = (slug: string) => `/solutions/${slug}/`;
export const inquiryHref = (slug: string, demo = false) => `/contact/?interest=${slug}${demo ? '&intent=demo' : ''}`;
