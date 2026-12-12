'use client';

import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  ClipboardCheck,
  Clock3,
  Files,
  GraduationCap,
  LayoutDashboard,
  Pause,
  Play,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import {
  academicYear,
  institutionName,
  roles,
  statusTone,
  termLabels,
  type Chart,
  type Role,
  type Term,
  type Workspace,
} from '@/data/mis-demo';
import './mis-demo.css';

const icons = {
  students: GraduationCap,
  faculty: Users,
  attendance: Clock3,
  finance: Wallet,
  reports: ChartNoAxesCombined,
  academic: BookOpen,
  calendar: CalendarDays,
  checks: ClipboardCheck,
  files: Files,
  quality: ShieldCheck,
};

function SampleChart({ chart, term }: { chart: Chart; term: Term }) {
  const values = chart.values[term];
  const comparison = chart.comparison?.[term];
  const valueText = (value: number) =>
    chart.unit === ' L' ? `₹${value} lakh` : `${value}${chart.unit}`;
  const linePoints = values.map((value, i) => [
    10 + (280 * i) / (values.length - 1),
    77 - (value / chart.max) * 66,
  ]);
  return (
    <div className="mis-panel mis-chart" data-tone={chart.tone} data-chart={chart.kind}>
      <h4>{chart.title}</h4>
      <p className="mis-muted">{chart.subtitle}</p>
      {comparison && (
        <p className="mis-legend">
          <span>Collections</span>
          <span>Expenses</span>
        </p>
      )}
      {chart.kind === 'line' && (
        <svg className="mis-line" viewBox="0 0 300 82" preserveAspectRatio="none" aria-hidden="true">
          <path d="M10 11H290 M10 44H290 M10 77H290" stroke="var(--mis-border)" />
          <polyline
            points={linePoints.map((point) => point.join(',')).join(' ')}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          {linePoints.map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="3" fill="currentColor" />
          ))}
        </svg>
      )}
      <ul className={chart.kind === 'line' ? 'mis-line-values' : 'mis-series'}>
        {chart.labels.map((label, i) => (
          <li key={label}>
            <span>{label}</span>
            {chart.kind !== 'line' && (
              <div className="mis-chart-track" aria-hidden="true">
                <i style={{ width: `${(values[i] / chart.max) * 100}%` }} />
                {comparison && <i style={{ width: `${(comparison[i] / chart.max) * 100}%` }} />}
              </div>
            )}
            <strong>
              {values[i] === 0 && label === 'Database Lab' ? '—' : valueText(values[i])}
              {comparison && (
                <>
                  <span aria-hidden="true"> / </span>
                  <span className="sr-only"> collections, </span>
                  {valueText(comparison[i])}
                  <span className="sr-only"> expenses</span>
                </>
              )}
            </strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Records({ workspace, term, compact }: { workspace: Workspace; term: Term; compact: boolean }) {
  return (
    <section className="mis-panel mis-records" aria-label={workspace.title}>
      {compact && <h4>{workspace.title}</h4>}
      <table>
        <thead>
          <tr>
            <th scope="col">Record</th>
            <th scope="col">{workspace.column}</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {workspace.rows.map((record) => {
            const status = record.statuses[term];
            return (
              <tr key={record.name}>
                <th scope="row">{record.name}</th>
                <td>{record.values[term]}</td>
                <td>
                  <span className="mis-status" data-tone={statusTone[status]}>
                    {status}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

function Profile({ role }: { role: Role }) {
  return (
    <div className="mis-profile">
      <span className="mis-avatar" aria-hidden="true">
        {initials(role.name)}
      </span>
      <div>
        <strong>{role.name}</strong>
        <span>{role.designation}</span>
        <span>{role.department}</span>
        <span className="mis-active">
          <i /> Active
        </span>
      </div>
    </div>
  );
}

function initials(name: string) {
  return name
    .split(' ')
    .slice(-2)
    .map((part) => part[0])
    .join('');
}

export function MisDemo() {
  const [roleIndex, setRoleIndex] = useState(0);
  const [term, setTerm] = useState<Term>(1);
  const [section, setSection] = useState(-1);
  const [showNotice, setShowNotice] = useState(false);
  const [cycling, setCycling] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reduceMotion = useReducedMotion();
  const bell = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const role = roles[roleIndex];
  const current = role.workspaces[section];
  const overview = section === -1;

  useEffect(() => {
    if (!cycling || hovered || focused) return;
    const timer = window.setTimeout(() => {
      setRoleIndex((index) => (index + 1) % roles.length);
      setSection(-1);
      setShowNotice(false);
    }, 7000);
    return () => window.clearTimeout(timer);
  }, [cycling, hovered, focused, roleIndex]);

  function goTo(index: number, focusHeading = false) {
    setCycling(false);
    setSection(index);
    setShowNotice(false);
    if (focusHeading)
      window.requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }

  return (
    <section className="mis-demo" aria-label="Interactive MIS & Analytics product preview">
      <div className="mis-toolbar">
        <span className="mis-demo-label">
          <i /> Interactive preview <small>Sample data</small>
        </span>
        <div className="mis-toolbar-actions">
          <label
            className="mis-select mis-role-select"
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={() => setHovered(false)}
          >
            <span className="sr-only">Preview role</span>
            <Users size={14} aria-hidden="true" />
            <select
              value={roleIndex}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onChange={(event) => {
                setRoleIndex(Number(event.target.value));
                goTo(-1);
              }}
            >
              {roles.map((item, index) => (
                <option value={index} key={item.label}>
                  {item.label}
                </option>
              ))}
            </select>
            <ChevronDown size={13} aria-hidden="true" />
          </label>
          <button
            className="mis-cycle"
            type="button"
            aria-pressed={cycling}
            aria-label={cycling ? 'Pause role tour' : 'Play role tour'}
            title={cycling ? 'Pause role tour' : 'Cycle through roles every seven seconds'}
            onClick={() => {
              setFocused(false);
              setHovered(false);
              setCycling(!cycling);
            }}
          >
            {cycling ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
          </button>
        </div>
      </div>
      <div
        className="mis-app"
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && showNotice) {
            event.stopPropagation();
            setShowNotice(false);
            bell.current?.focus();
          }
        }}
      >
        <header className="mis-header">
          <div className="mis-brand">
            <GraduationCap size={20} aria-hidden="true" />
            <span>
              <strong>FutureStack MIS</strong>
              <small>{institutionName}</small>
            </span>
          </div>
          <div className="mis-header-actions">
            <label className="mis-select mis-term-select">
              <span className="sr-only">Academic semester</span>
              <select
                value={term}
                onChange={(event) => {
                  setTerm(Number(event.target.value) as Term);
                  setCycling(false);
                }}
              >
                {termLabels.map((label, index) => (
                  <option key={label} value={index}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown size={12} aria-hidden="true" />
            </label>
            <button
              ref={bell}
              className="mis-bell"
              aria-label="Notifications"
              aria-expanded={showNotice}
              type="button"
              onClick={() => {
                setShowNotice(!showNotice);
                setCycling(false);
              }}
            >
              <Bell size={16} aria-hidden="true" />
              <i aria-hidden="true" />
            </button>
            <span className="mis-avatar mis-header-avatar" aria-hidden="true">
              {initials(role.name)}
            </span>
          </div>
          {showNotice && (
            <aside className="mis-notice" aria-label="Notifications">
              <div>
                <strong>Notifications</strong>
                <button
                  aria-label="Close notifications"
                  type="button"
                  onClick={() => {
                    setShowNotice(false);
                    bell.current?.focus();
                  }}
                >
                  <X size={17} />
                </button>
              </div>
              <button
                className="mis-notice-item"
                type="button"
                onClick={() => {
                  goTo(role.notice.workspace);
                  bell.current?.focus();
                }}
              >
                <span>
                  <strong>{role.notice.title}</strong>
                  <span>{role.notice.text[term]}</span>
                </span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </aside>
          )}
        </header>
        <div className="mis-grid">
          <aside className="mis-sidebar">
            <Profile role={role} />
            <nav aria-label="MIS workspaces">
              {[
                { title: 'Overview', Icon: LayoutDashboard },
                ...role.workspaces.map(({ title, icon }) => ({ title, Icon: icons[icon] })),
              ].map(({ title, Icon }, index) => (
                <button
                  key={index}
                  type="button"
                  aria-current={section === index - 1 ? 'page' : undefined}
                  onClick={() => goTo(index - 1)}
                >
                  <Icon size={15} aria-hidden="true" />
                  {title}
                </button>
              ))}
            </nav>
          </aside>
          <div className="mis-main">
            <motion.div
              key={`${roleIndex}-${section}-${term}`}
              initial={
                reduceMotion || (roleIndex === 0 && overview && term === 1)
                  ? false
                  : { opacity: 0, y: 3 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.18 }}
            >
              <div className="mis-heading">
                <p className="mis-muted">
                  {academicYear} <span aria-hidden="true">·</span> {termLabels[term]}
                </p>
                <h3 ref={heading} tabIndex={-1}>
                  {current?.title ?? role.title}
                </h3>
              </div>
              {overview ? (
                <>
                  <dl className="mis-metrics">
                    {role.metrics.map(({ label, values, context, icon, tone }) => {
                      const Icon = icons[icon];
                      return (
                        <div data-tone={tone} key={label} className="mis-kpi">
                          <dt>
                            <Icon size={15} aria-hidden="true" />
                            {label}
                          </dt>
                          <dd>
                            {values[term]}
                            <span>{context}</span>
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                  <div className="mis-insights">
                    <SampleChart chart={role.chart} term={term} />
                    <div className="mis-panel mis-task">
                      <span className="mis-task-icon">
                        <Bell size={15} aria-hidden="true" />
                      </span>
                      <div>
                        <h4>{role.notice.title}</h4>
                        <p className="mis-muted">{role.notice.text[term]}</p>
                      </div>
                      <button type="button" onClick={() => goTo(role.notice.workspace, true)}>
                        View workspace <ArrowRight size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <Records workspace={role.workspaces[0]} term={term} compact />
                </>
              ) : (
                <>
                  <Records workspace={current} term={term} compact={false} />
                  <button className="mis-return" type="button" onClick={() => goTo(-1, true)}>
                    <Check size={14} aria-hidden="true" /> Back to overview
                  </button>
                </>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
