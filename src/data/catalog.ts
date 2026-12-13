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

export const productHref = (slug: string) => `/products/${slug}/`;
export const solutionHref = (slug: string) => `/solutions/${slug}/`;
export const inquiryHref = (slug: string, demo = false) => `/contact/?interest=${slug}${demo ? '&intent=demo' : ''}`;
