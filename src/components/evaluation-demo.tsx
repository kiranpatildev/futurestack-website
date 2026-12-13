'use client';

import Image from 'next/image';
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Download,
  FileCheck2,
  FileStack,
  Flag,
  Minus,
  PenLine,
  Plus,
  ScanLine,
  X,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { formatMarks, marksDistribution, scans, script } from '@/data/evaluation-demo';
import './evaluation-demo.css';

const workspaces = [
  { title: 'Digitization', icon: ScanLine },
  { title: 'Digital Evaluation', icon: PenLine },
  { title: 'Moderation & Review', icon: ClipboardCheck },
  { title: 'Reports & Analytics', icon: BarChart3 },
] as const;

type Point = { x: number; y: number };
const file = (index: number) => `/images/evaluation/${scans[index].asset}.webp`;
const maxTotal = scans.length * script.maxPerQuestion;
const zoomLevels = [100, 125, 150, 175, 200];

function Tool({ label, children, ...props }: React.ComponentProps<'button'> & { label: string }) {
  return (
    <button type="button" className="eval-tool" aria-label={label} title={label} {...props}>
      {children}
    </button>
  );
}

function ScanImage({
  page,
  thumbnail = false,
  zoom = 100,
}: {
  page: number;
  thumbnail?: boolean;
  zoom?: number;
}) {
  return (
    <Image
      src={file(page)}
      alt={thumbnail ? '' : scans[page].alt}
      width={thumbnail ? 72 : 960}
      height={thumbnail ? 98 : 1303}
      sizes={thumbnail ? '72px' : zoom > 100 ? 'min(85vw, 840px)' : '(max-width: 600px) 70vw, 440px'}
      className="eval-image"
      draggable={false}
    />
  );
}

function Badge({ children, tone = 'blue' }: { children: ReactNode; tone?: 'blue' | 'green' | 'amber' }) {
  return (
    <span className="eval-badge" data-tone={tone}>
      {children}
    </span>
  );
}

function PaperViewer({
  page,
  setPage,
  flag,
  setFlag,
}: {
  page: number;
  setPage: (page: number) => void;
  flag: Point | undefined;
  setFlag: (point: Point | undefined) => void;
}) {
  const [zoomIndex, setZoomIndex] = useState(0);
  const [placingFlag, setPlacingFlag] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const flagTool = useRef<HTMLButtonElement>(null);
  const zoom = zoomLevels[zoomIndex];
  useEffect(() => {
    setPlacingFlag(false);
    stage.current?.scrollTo(0, 0);
  }, [page]);

  function navigate(index: number) {
    setPage(index);
  }
  function placeFlag(event: MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setFlag(
      event.detail === 0
        ? { x: 50, y: 35 }
        : {
            x: (100 * (event.clientX - rect.left)) / rect.width,
            y: (100 * (event.clientY - rect.top)) / rect.height,
          },
    );
    setPlacingFlag(false);
    window.requestAnimationFrame(() => flagTool.current?.focus({ preventScroll: true }));
  }

  return (
    <section className="eval-viewer eval-panel" aria-label="Answer sheet viewer">
      <div className="eval-viewer-tools">
        <div className="eval-tool-group">
          <Tool label="Previous page" disabled={page === 0} onClick={() => navigate(page - 1)}>
            <ChevronLeft size={16} />
          </Tool>
          <span className="eval-page-count" aria-live="polite">
            Page {page + 1} / {scans.length}
          </span>
          <Tool
            label="Next page"
            disabled={page === scans.length - 1}
            onClick={() => navigate(page + 1)}
          >
            <ChevronRight size={16} />
          </Tool>
        </div>
        <div className="eval-tool-group">
          <Tool label="Zoom out" disabled={zoomIndex === 0} onClick={() => setZoomIndex(zoomIndex - 1)}>
            <Minus size={14} />
          </Tool>
          <button
            type="button"
            className="eval-zoom"
            aria-label={`Zoom ${zoom} percent. Reset zoom`}
            onClick={() => {
              setZoomIndex(0);
              stage.current?.scrollTo(0, 0);
            }}
          >
            {zoom}%
          </button>
          <Tool
            label="Zoom in"
            disabled={zoomIndex === zoomLevels.length - 1}
            onClick={() => setZoomIndex(zoomIndex + 1)}
          >
            <Plus size={14} />
          </Tool>
          <button
            ref={flagTool}
            className="eval-tool eval-flag"
            type="button"
            aria-pressed={placingFlag}
            aria-label="Place review flag"
            title="Place review flag"
            onClick={() => setPlacingFlag(!placingFlag)}
          >
            <Flag size={15} />
          </button>
        </div>
      </div>
      <div
        className="eval-paper-stage"
        ref={stage}
        tabIndex={zoomIndex > 0 ? 0 : undefined}
        role={zoomIndex > 0 ? 'region' : undefined}
        aria-label={zoomIndex > 0 ? 'Zoomed answer sheet. Scroll to pan.' : undefined}
      >
        <div className="eval-paper" style={{ '--eval-zoom': zoom / 100 } as CSSProperties}>
          {placingFlag ? (
            <button
              type="button"
              className="eval-flag-target"
              onClick={placeFlag}
              aria-label={`Flag a point on page ${page + 1}`}
            >
              <ScanImage page={page} zoom={zoom} />
            </button>
          ) : (
            <ScanImage page={page} zoom={zoom} />
          )}
          {flag && (
            <span
              className="eval-flag-pin"
              style={{ left: `${flag.x}%`, top: `${flag.y}%` }}
              title="Review flag"
            >
              <Flag size={13} aria-hidden="true" />
            </span>
          )}
        </div>
      </div>
      <div className="eval-scan-caption">
        <span aria-live="polite">
          {placingFlag
            ? 'Select a point on the scan to flag it.'
            : flag
              ? 'Review flag added to this page.'
              : 'Anonymized scan · original markings'}
        </span>
        {flag && !placingFlag && (
          <Tool
            label="Remove review flag"
            onClick={() => {
              setFlag(undefined);
              flagTool.current?.focus({ preventScroll: true });
            }}
          >
            <X size={14} />
          </Tool>
        )}
      </div>
    </section>
  );
}

function Rubric({
  scores,
  total,
  page,
  expanded,
  setPage,
  setScore,
}: {
  scores: number[];
  total: number;
  page: number;
  expanded: boolean;
  setPage: (page: number) => void;
  setScore: (index: number, score: number) => void;
}) {
  return (
    <section className="eval-panel eval-rubric" aria-label="Question-wise marks">
      <div className="eval-panel-head">
        <div>
          <h4>Marking rubric</h4>
          <p>Use + or − to adjust a score.</p>
        </div>
      </div>
      <div className="eval-total">
        <span>Examiner total</span>
        <output aria-live="polite">
          {formatMarks(total)}
          <small> / {maxTotal}</small>
        </output>
      </div>
      <ul className="eval-questions">
        {scans.map((scan, index) => (expanded || index === page) && (
          <li key={scan.asset} data-current={index === page}>
            <button
              type="button"
              aria-current={index === page ? 'true' : undefined}
              className="eval-question-link"
              onClick={() => setPage(index)}
            >
              <span>
                <strong>{scan.question}</strong> {scan.title}
              </span>
              <ChevronRight size={14} aria-hidden="true" />
            </button>
            {index === page && <p className="eval-question-focus">{scan.focus}</p>}
            <div className="eval-score-tools">
              <Tool
                label={`Decrease marks for ${scan.question}`}
                disabled={scores[index] === 0}
                onClick={() => setScore(index, scores[index] - 0.5)}
              >
                <Minus size={14} />
              </Tool>
              <span>
                {formatMarks(scores[index])} <small>/ {script.maxPerQuestion}</small>
              </span>
              <Tool
                label={`Increase marks for ${scan.question}`}
                disabled={scores[index] === script.maxPerQuestion}
                onClick={() => setScore(index, scores[index] + 0.5)}
              >
                <Plus size={14} />
              </Tool>
            </div>
          </li>
        ))}
      </ul>
      <p className="eval-footnote">Demo scores are separate from the scan markings.</p>
    </section>
  );
}

function Digitize({
  page,
  setPage,
  verified,
  toggle,
  openEvaluation,
}: {
  page: number;
  setPage: (page: number) => void;
  verified: boolean[];
  toggle: () => void;
  openEvaluation: () => void;
}) {
  return (
    <div className="eval-split eval-digitize">
      <section className="eval-panel eval-scan-list" aria-label="Scanned booklet">
        <div className="eval-panel-head">
          <div>
            <h4>Scanned booklet</h4>
            <p>
              {verified.filter(Boolean).length} of {scans.length} pages verified
            </p>
          </div>
          <Badge>Scan batch DS-12</Badge>
        </div>
        <ul>
          {scans.map((scan, index) => (
            <li key={scan.asset}>
              <button
                type="button"
                aria-current={page === index ? 'page' : undefined}
                onClick={() => setPage(index)}
              >
                <ScanImage page={index} thumbnail />
                <span>
                  <strong>Page {index + 1}</strong>
                  <small>{scan.title}</small>
                </span>
                <Badge tone={verified[index] ? 'green' : 'amber'}>
                  {verified[index] ? 'Verified' : 'To verify'}
                </Badge>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className="eval-panel eval-scan-review" aria-label="Scan verification">
        <div className="eval-panel-head">
          <div>
            <h4>Verify page {page + 1}</h4>
            <p>Check that the writing is legible and the page is complete.</p>
          </div>
        </div>
        <div className="eval-scan-paper">
          <ScanImage page={page} />
        </div>
        <div className="eval-panel-actions">
          <button type="button" className="eval-button" onClick={toggle}>
            {verified[page] ? 'Undo verification' : 'Mark verified'} <Check size={15} />
          </button>
          <button type="button" className="eval-link" onClick={openEvaluation}>
            Open in evaluation <ArrowRight size={15} />
          </button>
        </div>
      </section>
    </div>
  );
}

function Moderation({
  scores,
  reviewed,
  confirm,
}: {
  scores: number[];
  reviewed: (number | null)[];
  confirm: (index: number) => void;
}) {
  const pending = scans.filter(
    (scan, i) => scan.moderator !== scores[i] && reviewed[i] !== scores[i],
  ).length;
  return (
    <section className="eval-panel eval-register" aria-label="Moderation register">
      <div className="eval-panel-head">
        <div>
          <h4>Moderation register</h4>
          <p>Compare examiner scores with a sample second review.</p>
        </div>
        <Badge tone={pending ? 'amber' : 'green'}>
          {pending ? `${pending} to review` : 'Review complete'}
        </Badge>
      </div>
      <div className="eval-moderation-list">
        {scans.map((scan, i) => {
          const delta = scan.moderator - scores[i];
          const verified = reviewed[i] === scores[i];
          return (
            <article key={scan.asset}>
              <div className="eval-moderation-head">
                <h5>
                  <span>{scan.question}</span> {scan.title}
                </h5>
                <Badge tone={delta && !verified ? 'amber' : 'green'}>
                  {verified ? 'Verified' : delta ? 'Discrepancy' : 'Match'}
                </Badge>
              </div>
              <dl>
                <div>
                  <dt>Examiner</dt>
                  <dd>{formatMarks(scores[i])}</dd>
                </div>
                <div>
                  <dt>Moderator</dt>
                  <dd>{formatMarks(scan.moderator)}</dd>
                </div>
                <div>
                  <dt>Difference</dt>
                  <dd>
                    {delta > 0 ? '+' : ''}
                    {formatMarks(delta)}
                  </dd>
                </div>
              </dl>
              {Boolean(delta) && !verified && (
                <button type="button" className="eval-button" onClick={() => confirm(i)}>
                  Verify {scan.question} <Check size={14} />
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Reports({ scores, total }: { scores: number[]; total: number }) {
  const progress = Math.round((script.completed / script.assigned) * 100);
  function downloadReport() {
    const rows = [
      ['Script', 'Question', 'Examiner marks', 'Maximum'],
      ...scans.map((scan, i) => [script.id, scan.question, scores[i], script.maxPerQuestion]),
      [script.id, 'Total', total, maxTotal],
    ];
    const url = URL.createObjectURL(
      new Blob([rows.map((row) => row.join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = `sample-evaluation-${script.id}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div className="eval-reports">
      <section className="eval-panel eval-report-progress">
        <div>
          <h4>Evaluation progress</h4>
          <p>{script.batch} · fictional cohort</p>
        </div>
        <strong>
          {script.completed}
          <small> / {script.assigned} scripts</small>
        </strong>
        <progress aria-label="Scripts evaluated" value={script.completed} max={script.assigned} />
        <span>{progress}% complete</span>
      </section>
      <section className="eval-panel eval-distribution">
        <div>
          <h4>Marks distribution</h4>
          <p>Completed cohort scripts by score out of {maxTotal}</p>
        </div>
        <ul>
          {marksDistribution.map(({ range, scripts }) => (
            <li key={range}>
              <span>{range}</span>
              <span className="eval-distribution-track" aria-hidden="true">
                <i style={{ width: `${(scripts / 24) * 100}%` }} />
              </span>
              <strong>{scripts}</strong>
            </li>
          ))}
        </ul>
      </section>
      <section className="eval-panel eval-report-table">
        <div className="eval-panel-head">
          <div>
            <h4>Consolidated script report</h4>
            <p>Current examiner marks · Script {script.id}</p>
          </div>
          <button type="button" className="eval-button" onClick={downloadReport}>
            <Download size={15} /> Download sample CSV
          </button>
        </div>
        <table>
          <thead>
            <tr>
              <th scope="col">Question</th>
              <th scope="col">Awarded</th>
              <th scope="col">Maximum</th>
            </tr>
          </thead>
          <tbody>
            {scans.map((scan, index) => (
              <tr key={scan.asset}>
                <th scope="row">
                  {scan.question} · {scan.title}
                </th>
                <td>{formatMarks(scores[index])}</td>
                <td>{script.maxPerQuestion}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total</th>
              <td>{formatMarks(total)}</td>
              <td>{maxTotal}</td>
            </tr>
          </tfoot>
        </table>
      </section>
    </div>
  );
}

export function EvaluationDemo({ expanded }: { expanded: boolean }) {
  const [workspace, setWorkspace] = useState(1);
  const [page, setPage] = useState(1);
  const [scores, setScores] = useState<number[]>(() => scans.map((scan) => scan.score));
  const [flags, setFlags] = useState<Partial<Record<number, Point>>>({});
  const [verified, setVerified] = useState([true, true, false, false]);
  const [reviewed, setReviewed] = useState<(number | null)[]>([null, null, null, null]);
  const id = useId();
  const tabButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const reduceMotion = useReducedMotion();
  const total = scores.reduce((sum, score) => sum + score, 0);

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = workspaces.length;
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
        next = (index + 1) % count;
        break;
      case 'ArrowLeft':
        next = (index - 1 + count) % count;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = count - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setWorkspace(next);
    tabButtons.current[next]?.focus();
  }

  return (
    <section className="eval-demo" aria-label="Interactive Digital Evaluation product demo" data-expanded={expanded}>
      <div className="eval-app">
        <header className="eval-header">
          <span className="eval-brand-icon">
            <FileCheck2 size={19} aria-hidden="true" />
          </span>
          <div>
            <strong>Evaluation desk</strong>
            <small>
              {script.subject} · {script.batch}
            </small>
          </div>
          <span className="eval-script">
            <FileStack size={14} aria-hidden="true" /> Script {script.id}
          </span>
        </header>
        <div className="eval-tabs" role="tablist" aria-label="Evaluation workspaces">
          {workspaces.map(({ title, icon: Icon }, index) => (
            <button
              type="button"
              role="tab"
              key={title}
              id={`${id}-tab-${index}`}
              aria-selected={workspace === index}
              aria-controls={`${id}-panel-${index}`}
              tabIndex={workspace === index ? 0 : -1}
              onClick={() => setWorkspace(index)}
              onKeyDown={(event) => navigateTabs(event, index)}
              ref={(element) => {
                tabButtons.current[index] = element;
              }}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{title}</span>
            </button>
          ))}
        </div>
        <div className="eval-context">
          <span>
            <i /> Interactive demo
          </span>
          <span>Sample data</span>
        </div>
        {workspaces.map(({ title }, index) => (
          <div
            key={title}
            id={`${id}-panel-${index}`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${index}`}
            hidden={workspace !== index}
          >
            {workspace === index && (
              <motion.div
                className="eval-workspace"
                initial={reduceMotion || index === 1 ? false : { opacity: 0.65, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.18 }}
              >
                {index === 0 && (
                  <Digitize
                    page={page}
                    setPage={setPage}
                    verified={verified}
                    toggle={() =>
                      setVerified((values) => values.map((value, i) => (i === page ? !value : value)))
                    }
                    openEvaluation={() => {
                      setWorkspace(1);
                      tabButtons.current[1]?.focus();
                    }}
                  />
                )}
                {index === 1 && (
                  <div className="eval-split">
                    <PaperViewer
                      page={page}
                      setPage={setPage}
                      flag={flags[page]}
                      setFlag={(flag) => setFlags((all) => ({ ...all, [page]: flag }))}
                    />
                    <Rubric
                      scores={scores}
                      total={total}
                      page={page}
                      expanded={expanded}
                      setPage={setPage}
                      setScore={(index, score) =>
                        setScores((values) => values.map((value, i) => (i === index ? score : value)))
                      }
                    />
                  </div>
                )}
                {index === 2 && (
                  <Moderation
                    scores={scores}
                    reviewed={reviewed}
                    confirm={(index) =>
                      setReviewed((values) =>
                        values.map((value, i) => (i === index ? scores[index] : value)),
                      )
                    }
                  />
                )}
                {index === 3 && <Reports scores={scores} total={total} />}
              </motion.div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
