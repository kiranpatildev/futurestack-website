'use client';

import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  Files,
  GraduationCap,
  LayoutDashboard,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { animate, motion, useReducedMotion } from 'motion/react';
import { Fragment, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { sampleDataLabel } from '@/data/catalog';
import {
  approvalDemo,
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
const attentionKey = 'futurestack.mis.attention-seen';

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

function Records({ workspace, term, compact, approved, onApprove }: {
  workspace: Workspace;
  term: Term;
  compact: boolean;
  approved?: ReadonlySet<string>;
  onApprove?: (name: string) => void;
}) {
  const [openRecord, setOpenRecord] = useState<number | null>(null);
  const id = useId();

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
          {workspace.rows.map((record, index) => {
            const statusFor = (period: number) => (
              record.statuses[period] === 'In review' && approved?.has(record.name)
                ? approvalDemo.approved : record.statuses[period]
            );
            const status = statusFor(term);
            const expanded = openRecord === index;
            const detailId = `${id}-record-${index}`;
            return (
              <Fragment key={record.name}>
                <tr
                  className="mis-record-row"
                  data-expanded={expanded}
                  onClick={() => setOpenRecord(expanded ? null : index)}
                >
                  <th scope="row">
                    <button
                      className="mis-record-button"
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={expanded ? detailId : undefined}
                    >
                      <ChevronRight size={14} aria-hidden="true" />
                      <span>{record.name}</span>
                    </button>
                  </th>
                  <td>{record.values[term]}</td>
                  <td>
                    <span className="mis-status" data-tone={statusTone[status]}>
                      {status}
                    </span>
                  </td>
                </tr>
                {expanded && (
                  <tr className="mis-record-detail" id={detailId}>
                    <td colSpan={3}>
                      <p>{workspace.column} by semester</p>
                      <dl>
                        {termLabels.map((label, i) => (
                          <div key={label} data-current={i === term}>
                            <dt>{label}</dt>
                            <dd>
                              <strong>{record.values[i]}</strong>{' '}
                              <span className="mis-status" data-tone={statusTone[statusFor(i)]}>
                                {statusFor(i)}
                              </span>
                            </dd>
                          </div>
                        ))}
                      </dl>
                      {onApprove && record.statuses[term] === 'In review' && (
                        <>
                          <button
                            type="button"
                            className="mis-approve"
                            aria-disabled={status === approvalDemo.approved}
                            onClick={() => {
                              if (status !== approvalDemo.approved) onApprove(record.name);
                            }}
                          >
                            {status === approvalDemo.approved ? approvalDemo.approved : approvalDemo.action}
                          </button>
                          <span className="sr-only" role="status">
                            {status === approvalDemo.approved && approvalDemo.confirmation}
                          </span>
                        </>
                      )}
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

function MetricValue({ value, animated }: { value: string; animated: boolean }) {
  const output = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = output.current;
    if (!element || !animated) return;
    const parsed = /^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/.exec(value);
    if (!parsed) return;
    const [, prefix, digits, suffix] = parsed;
    const target = Number(digits.replace(/,/g, ''));
    const decimals = digits.split('.')[1]?.length ?? 0;
    const format = new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    const counter = animate(target * 0.78, target, {
      duration: 0.55,
      ease: 'easeOut',
      onUpdate: (number) => {
        element.textContent = prefix + format.format(number) + suffix;
      },
      onComplete: () => {
        element.textContent = value;
      },
    });
    return () => {
      counter.stop();
      element.textContent = value;
    };
  }, [value, animated]);

  return (
    <>
      <span className="sr-only">{value} </span>
      <span ref={output} aria-hidden="true">
        {value}
      </span>
    </>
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

export function MisDemo({ expanded, toolbar }: { expanded: boolean; toolbar?: HTMLDivElement | null }) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [term, setTerm] = useState<Term>(1);
  const [section, setSection] = useState(-1);
  const [approved, setApproved] = useState<ReadonlySet<string>>(() => new Set());
  const [showNotice, setShowNotice] = useState(false);
  const [showAttention, setShowAttention] = useState(true);
  const [visible, setVisible] = useState(false);
  const reduceMotion = useReducedMotion();
  const id = useId();
  const workspaceId = `${id}-workspace`;
  const noticeId = `${id}-notice`;
  const roleSelectId = `${id}-role`;
  const bell = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const role = roles[roleIndex];
  const current = role.workspaces[section];
  const overview = section === -1;
  const guide = showAttention && roleIndex === 0 && overview;
  const animateData = visible && reduceMotion === false;
  const approvalWorkspace = role.workspaces[role.notice.workspace];
  const canApprove = roleIndex === 0 && current === approvalWorkspace;
  const noticeText = roleIndex === 0 && term === 1 && approved.size
    ? approvalDemo.pending(approvalWorkspace.rows.filter(row => row.statuses[term] === 'In review' && !approved.has(row.name)).length)
    : role.notice.text[term];

  useEffect(() => {
    try {
      if (localStorage.getItem(attentionKey)) setShowAttention(false);
    } catch {
      // Storage can be unavailable in embedded or private contexts.
    }
  }, []);

  useEffect(() => {
    if (!frame.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.3 },
    );
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  function goTo(index: number, focusHeading = false) {
    const trigger = document.activeElement;
    setSection(index);
    setShowNotice(false);
    window.requestAnimationFrame(() => {
      const title = heading.current;
      const active = document.activeElement;
      if (!title || (active !== trigger && active !== document.body)) return;
      if (focusHeading) title.focus({ preventScroll: true });
      if ((focusHeading || index >= 0) && title.getBoundingClientRect().bottom > window.innerHeight) {
        title.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function dismissAttention() {
    if (!showAttention) return;
    setShowAttention(false);
    try {
      localStorage.setItem(attentionKey, '1');
    } catch {
      // The current demo can still dismiss the guidance.
    }
  }

  const roleControl = (
    <div className="mis-select mis-role-select" data-attention={showAttention} data-in-view={visible}>
      <label htmlFor={roleSelectId} className="mis-role-label">
        View as
      </label>
      <select
        id={roleSelectId}
        value={roleIndex}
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
      <ChevronDown size={15} aria-hidden="true" />
    </div>
  );

  return (
    <section
      className="mis-demo"
      aria-label="Interactive MIS & Analytics product preview"
      data-expanded={expanded}
      data-attention={showAttention}
      data-in-view={visible}
      onClickCapture={dismissAttention}
      onChangeCapture={dismissAttention}
      onPointerDownCapture={(event) => {
        if (event.target instanceof HTMLSelectElement) dismissAttention();
      }}
      onKeyDownCapture={(event) => {
        if (
          event.target instanceof HTMLSelectElement &&
          ['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)
        ) {
          dismissAttention();
        }
      }}
    >
      {toolbar ? createPortal(roleControl, toolbar) : roleControl}
      <div
        className="mis-app"
        ref={frame}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && showNotice) {
            event.stopPropagation();
            setShowNotice(false);
            bell.current?.focus();
          }
        }}
      >
        <header className="mis-header">
          <span className="mis-window-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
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
              aria-controls={showNotice ? noticeId : undefined}
              type="button"
              onClick={() => {
                setShowNotice(!showNotice);
              }}
            >
              <Bell size={16} aria-hidden="true" />
              <i aria-hidden="true" />
            </button>
            <span className="mis-avatar mis-header-avatar" aria-hidden="true">
              {initials(role.name)}
            </span>
          </div>
          <span className="demo-sample-badge">{sampleDataLabel}</span>
          {showNotice && (
            <aside id={noticeId} className="mis-notice" aria-label="Notifications">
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
                onClick={() => goTo(role.notice.workspace, true)}
              >
                <span>
                  <strong>{role.notice.title}</strong>
                  <span>{noticeText}</span>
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
                  aria-controls={workspaceId}
                  data-guided={guide && index - 1 === role.notice.workspace}
                  onClick={() => goTo(index - 1)}
                >
                  <Icon size={15} aria-hidden="true" />
                  <span>{title}</span>
                  {guide && index - 1 === role.notice.workspace && (
                    <i className="mis-attention-dot" aria-hidden="true" />
                  )}
                  <ChevronRight className="mis-nav-chevron" size={13} aria-hidden="true" />
                </button>
              ))}
            </nav>
          </aside>
          <div className="mis-main" id={workspaceId}>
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
                            <MetricValue value={values[term]} animated={animateData} />
                            <span className="mis-kpi-context">{context}</span>
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                  <div className="mis-insights">
                    <div className="mis-chart-motion" data-animate={animateData}>
                      <SampleChart chart={role.chart} term={term} />
                    </div>
                    <div className="mis-panel mis-task">
                      <span className="mis-task-icon">
                        <Bell size={15} aria-hidden="true" />
                      </span>
                      <div>
                        <h4>{role.notice.title}</h4>
                        <p className="mis-muted">{noticeText}</p>
                      </div>
                      <button type="button" onClick={() => goTo(role.notice.workspace, true)}>
                        Open {role.workspaces[role.notice.workspace].title}{' '}
                        <ArrowRight size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  {expanded && <Records workspace={role.workspaces[0]} term={term} compact />}
                </>
              ) : (
                <>
                  <Records
                    workspace={current}
                    term={term}
                    compact={false}
                    approved={canApprove ? approved : undefined}
                    onApprove={canApprove ? name => setApproved(previous => new Set([...previous, name])) : undefined}
                  />
                  <button className="mis-return" type="button" onClick={() => goTo(-1, true)}>
                    <ArrowLeft size={14} aria-hidden="true" /> Back to overview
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
