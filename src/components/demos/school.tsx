'use client';

import { Building2, CalendarDays, Check, Circle, GraduationCap, Users } from 'lucide-react';
import { useState } from 'react';
import { DemoChoices, DemoFrame, type DemoProps } from './frame';
import './school.css';

const roles = ['Administrator', 'Teacher', 'Parent', 'Student'] as const;
const perspectives = {
  Administrator: {
    icon: Building2, title: 'Class 8B operations', connection: 'Class register',
    note: 'The register updates as teachers record attendance.',
    timeline: [['08:20', 'Morning registration', 'Class 8B'], ['10:10', 'Science lab', 'Room 03'], ['15:10', 'Route 04 departure', 'East gate']],
    records: [['Fee collection', '24 of 28 settled'], ['Staff coverage', 'All 6 lessons staffed'], ['Maths checkpoint', 'Class average 76%'], ['Trip consent', '23 of 28 received']],
  },
  Teacher: {
    icon: Users, title: 'My morning register', connection: 'Teacher register',
    note: 'Record Maya’s attendance, then switch to Parent or Administrator to see the same update.',
    timeline: [['08:20', 'Take attendance', 'Class 8B'], ['09:00', 'Mathematics', 'Linear equations'], ['12:00', 'Review practice sheets', '6 to review']],
    records: [['Assignment', 'Equations practice · Thu'], ['Next lesson', 'Class 8A · 13:15'], ['Maya’s checkpoint', '18 of 24'], ['Teaching resources', 'Unit 03 · Algebra']],
  },
  Parent: {
    icon: Users, title: 'Maya’s school day', connection: 'Family update',
    note: 'The family view reflects the status recorded in the classroom.',
    timeline: [['08:20', 'Attendance update', 'Class 8B'], ['10:10', 'Science lab', 'Bring notebook'], ['15:10', 'Route 04 departure', 'Oak Junction']],
    records: [['Term fees', 'Paid'], ['Maths checkpoint', '18 of 24'], ['Assignment', 'Equations practice · Thu'], ['School notice', 'Science trip consent']],
  },
  Student: {
    icon: GraduationCap, title: 'My school day', connection: 'Student timetable',
    note: 'See your check-in status, lessons and the work coming up next.',
    timeline: [['08:20', 'Morning check-in', 'Class 8B'], ['09:00', 'Mathematics', 'Linear equations'], ['10:10', 'Science lab', 'Room 03']],
    records: [['My checkpoint', '18 of 24'], ['Due Thursday', 'Equations practice'], ['Next activity', 'Robotics club · Fri'], ['Getting home', 'Route 04 · East gate']],
  },
} as const;

export default function SchoolDemo({ expanded }: DemoProps) {
  const [role, setRole] = useState<(typeof roles)[number]>('Teacher');
  const [attendance, setAttendance] = useState<'Pending' | 'Present' | 'Absent'>('Pending');
  const view = perspectives[role];
  const Icon = view.icon;
  const present = attendance === 'Present' ? 26 : 25;
  const absent = attendance === 'Absent' ? 3 : 2;

  return <DemoFrame theme="school" expanded={expanded} icon={<GraduationCap size={19} aria-hidden="true" />} name="Intelligent School" context="Willow Creek School · Class 8B">
    <div className="school-roles">
      <p className="live-kicker">Switch perspective</p>
      <DemoChoices label="School perspective" options={roles} value={role} onChange={setRole} />
    </div>
    <div className="live-body school-workspace">
      <section aria-label="School day view">
        <p className="live-kicker">Tue, 18 August</p>
        <h3 className="live-title">{view.title}</h3>
        <ol className="school-timeline" aria-label="School day view">
          {view.timeline.map(([time, event, detail], i) => <li key={time} data-current={i === 0}>
            <time>{time}</time><span className="school-node" />
            <div><strong>{event}</strong><small>{detail}</small></div>
          </li>)}
        </ol>
      </section>
      <section className="school-record" aria-label="Shared attendance record">
        <div className="school-record-heading">
          <span className="school-avatar" aria-hidden="true">MS</span>
          <div><h4>Maya Sen</h4><p>Class 8B · Roll 14</p></div>
          <Icon size={18} aria-hidden="true" />
        </div>
        <div className="school-register">
          <p className="live-kicker">{view.connection}</p>
          <p className="school-status" aria-live="polite" data-status={attendance}>
            {attendance === 'Present' ? <Check size={17} aria-hidden="true" /> : <Circle size={12} aria-hidden="true" />}
            {attendance === 'Pending' ? 'Attendance pending' : attendance}
          </p>
          {role === 'Administrator' && <p className="school-count" aria-live="polite">{present} present · {absent} absent{attendance === 'Pending' && ' · 1 pending'}</p>}
          <p className="live-muted">{view.note}</p>
          {role === 'Teacher' && <div className="school-actions">
            <button type="button" className="live-action" data-primary={attendance !== 'Present'} aria-pressed={attendance === 'Present'} onClick={() => setAttendance('Present')}><Check size={15} aria-hidden="true" /> Mark present</button>
            {expanded && <button type="button" className="live-action" aria-pressed={attendance === 'Absent'} onClick={() => setAttendance('Absent')}>Mark absent</button>}
          </div>}
        </div>
      </section>
      {expanded && <section className="school-records">
        <h4><CalendarDays size={17} aria-hidden="true" /> {role} records</h4>
        <dl>{view.records.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      </section>}
    </div>
  </DemoFrame>;
}
