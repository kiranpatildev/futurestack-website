import { ArrowDown, ArrowLeft, ArrowRight, CalendarDays } from 'lucide-react';
import { roles, termLabels } from '@/data/mis-demo';
import { ViewStack } from './view-stack';

const [students, faculty, attendance] = roles[0].metrics.map(metric => metric.values[1]);
const departments = String(roles[0].chart.labels.length);

function StudentSplit() {
  return <svg viewBox="0 0 288 112" aria-hidden="true">
    {roles[0].chart.labels.map((subject, index) => <g key={subject} transform={`translate(16 ${16 + index * 20})`}>
      <text y="5">{subject}</text>
      <rect x="47" y="-4" width="207" height="9" rx="3" fill="var(--accent-line)" />
      <rect x="47" y="-4" width={[187, 156, 134, 107, 98][index]} height="9" rx="3" fill="currentColor" />
    </g>)}
  </svg>;
}

function Performance() {
  return <svg viewBox="0 0 288 112" aria-hidden="true">
    <path d="M14 22H274M14 53H274M14 85H274" stroke="var(--accent-line)" strokeDasharray="3 4" />
    {[32, 45, 38, 58, 47, 56, 48, 57, 70, 65, 78, 83].map((height, i) =>
      <rect key={i} x={14 + i * 22} y={101 - height} width="14" height={height} rx="3" fill="var(--accent-line)" />)}
    <path d="M20 64 42 48 64 56 86 36 108 43 130 35 152 42 174 30 196 20 218 28 240 16 262 10"
      fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
    <circle cx="262" cy="10" r="5" fill="currentColor" stroke="white" strokeWidth="2" />
  </svg>;
}

function Overview() {
  return <svg viewBox="0 0 288 112" aria-hidden="true">
    <circle cx="60" cy="56" r="43" stroke="var(--accent-line)" strokeWidth="9" fill="white" />
    <circle cx="60" cy="56" r="43" pathLength="100" strokeDasharray="87 100" transform="rotate(-90 60 56)"
      fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
    <text x="60" y="57" textAnchor="middle" style={{ fontSize: 24, fontWeight: 600 }}>{attendance}</text>
    <text x="60" y="72" textAnchor="middle">Attendance</text>
    {['Fees collected', 'Evidence ready'].map((label, i) =>
      <g key={label} transform={`translate(122 ${i ? 60 : 9})`}>
        <rect width="155" height="43" rx="6" fill="white" />
        <text x="10" y="18">{label}</text><text x="145" y="18" textAnchor="end">{i ? '82%' : '89%'}</text>
        <rect x="10" y="27" width="135" height="5" rx="2" fill="var(--accent-tint)" />
        <rect x="10" y="27" width={i ? 111 : 120} height="5" rx="2" fill={i ? 'var(--demo-chrome)' : 'currentColor'} />
      </g>)}
  </svg>;
}

function Approvals() {
  return <svg viewBox="0 0 288 112" aria-hidden="true">
    {['Lab equipment', 'Faculty recruitment', 'Exam timetable'].map((label, i) =>
      <g key={label} transform={`translate(10 ${6 + i * 35})`}>
        <rect width="268" height="30" rx="6" fill="white" />
        <text x="12" y="20">{label}</text>
        <rect x="177" y="4" width="84" height="22" rx="11" fill={i === 2 ? 'var(--accent-tint)' : '#fff1dd'} />
        <text x="219" y="19" textAnchor="middle" style={{ fill: i === 2 ? 'var(--demo-chrome)' : '#85420b' }}>
          {i === 2 ? 'Approved' : 'Pending'}
        </text>
      </g>)}
  </svg>;
}

function Evidence() {
  return <svg viewBox="0 0 288 112" aria-hidden="true">
    {['Course files', 'Curriculum evidence', 'Feedback reports'].map((label, i) =>
      <g key={label} transform={`translate(18 ${10 + i * 25})`}>
        <rect width="15" height="15" rx="3" stroke="currentColor" fill={i === 2 ? 'white' : 'currentColor'} />
        {i !== 2 && <path d="m3 7 3 3 6-6" stroke="white" strokeWidth="2" fill="none" />}
        <text x="26" y="12">{label}</text>
      </g>)}
    <rect x="18" y="90" width="252" height="7" rx="3" fill="var(--accent-line)" />
    <rect x="18" y="90" width="207" height="7" rx="3" fill="currentColor" />
  </svg>;
}

const views = [
  { title: 'Student data', graphic: StudentSplit, line: 'Compare enrolment across departments.', stats: [['Students', students], ['Departments', departments], ['Faculty', faculty]] },
  { title: 'Attendance & results', graphic: Performance, line: 'Follow attendance and pass rates together.', stats: [['Attendance', attendance], ['Pass rate', '87%'], ['Students', students]] },
  { title: 'Institution overview', graphic: Overview, line: 'See enrolment, fees and results.', stats: [['Students', students], ['Faculty', faculty], ['Departments', departments]] },
  { title: 'Approval queue', graphic: Approvals, line: 'See which requests need a decision.', stats: [['Requests', '3'], ['Pending', '2'], ['Approved', '1']] },
  { title: 'Accreditation evidence', graphic: Evidence, line: 'Track evidence for accreditation reports.', stats: [['Items', '50'], ['Verified', '41'], ['To review', '9']] },
];

export function InstitutionViews() {
  return <ViewStack
    views={views.map(({ title, graphic: Graphic, line, stats }) => ({
      title,
      content: <>
        <div className="iv-visual"><Graphic /></div>
        <h2>{title}</h2>
        <p>{line}</p>
        <dl>{stats.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <div className="iv-term"><CalendarDays size={15} aria-hidden="true" />{termLabels[1]}</div>
      </>,
    }))}
    previous={<ArrowLeft size={19} aria-hidden="true" />}
    next={<ArrowRight size={19} aria-hidden="true" />}
    action={<ArrowDown size={19} aria-hidden="true" />}
  />;
}
