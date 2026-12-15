'use client';

import { ArrowDown, ArrowUpRight, Check, ClipboardList, Files, Mail, Sheet } from 'lucide-react';
import Link from 'next/link';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { inquiryHref, walkthrough } from '@/data/catalog';
import './mis-intro.css';

const beats = [
  { kind: 'sheet', title: 'Scattered spreadsheets', status: 'Split across files', detail: 'Student data', icon: Sheet, at: 0 },
  { kind: 'paper', title: 'Attendance & results', status: 'Still on paper', detail: 'Attendance & results', icon: Files, at: 930 },
  { kind: 'mail', title: 'Email approvals', status: 'Awaiting a reply', detail: 'Approval queue', icon: Mail, at: 1900 },
  { kind: 'report', title: 'Accreditation reports', status: 'Assembled by hand', detail: 'Accreditation evidence', icon: ClipboardList, at: 2850 },
] as const;

const resolutionAt = 3850;
const handoffAt = 5250;
const playbackRate = 0.8;
const handoffDuration = 850;
const skipDuration = 380;
const demoId = 'mis-preview';
const headline = 'One view of your institution.';

function DocumentPreview({ kind }: { kind: (typeof beats)[number]['kind'] }) {
  switch (kind) {
    case 'sheet':
      return <div className="mis-story-sample mis-story-sheet" aria-hidden="true">
        <table><thead><tr><th>Area</th><th>File</th></tr></thead>
          <tbody><tr><td>Admissions</td><td>enrolment.xlsx</td></tr><tr><td>Finance</td><td>fees-final.xlsx</td></tr><tr><td>Exams</td><td>results-v3.xlsx</td></tr></tbody>
        </table>
      </div>;
    case 'paper':
      return <div className="mis-story-sample mis-story-paper" aria-hidden="true">
        <p>Class 8B · Term register</p>
        <table><thead><tr><th>Student</th><th>Attendance</th><th>Result</th></tr></thead>
          <tbody><tr><td>Maya S.</td><td>Present</td><td>18 / 24</td></tr><tr><td>Arjun R.</td><td>Present</td><td>21 / 24</td></tr></tbody>
        </table>
      </div>;
    case 'mail':
      return <div className="mis-story-sample mis-story-mail" aria-hidden="true">
        <p><Mail size={15} /> <b>Purchase request</b><span>Mon</span></p>
        <p><Mail size={15} /> <b>Fwd: Purchase request</b><span>Wed</span></p>
        <p><Mail size={15} /> <b>Any update?</b><span>Fri</span></p>
      </div>;
    case 'report':
      return <div className="mis-story-sample mis-story-report" aria-hidden="true">
        <p>Evidence file · Draft</p>
        <ul><li><Check size={14} /> Attendance summary</li><li><span /> Assessment results</li><li><span /> Supporting evidence</li></ul>
      </div>;
  }
}

function StoryDocument({ scene, isPage = false }: { scene: number; isPage?: boolean }) {
  if (scene === beats.length) {
    return <article className="mis-story-document mis-story-board">
      <div className="mis-story-board-heading"><span className="mis-story-mark" aria-hidden="true" /> FutureStack MIS</div>
      <div className="mis-story-document-content">
        <div className="mis-story-file-title">
          {isPage ? <h1 id="mis-product-title">{headline}</h1> : <h2>{headline}</h2>}
        </div>
        <ul className="mis-story-board-records">
          {beats.map(({ detail, icon: Icon }) => <li key={detail}>
            <Icon size={16} aria-hidden="true" /><span>{detail}</span><Check size={14} aria-hidden="true" />
          </li>)}
        </ul>
      </div>
    </article>;
  }

  const { kind, title, status, icon: Icon } = beats[scene];
  return <article className="mis-story-document" data-kind={kind}>
    <div className="mis-story-document-content">
      <div className="mis-story-file-title">
        <span className="mis-story-file-icon"><Icon size={22} strokeWidth={1.6} aria-hidden="true" /></span>
        <h2>{title}</h2>
        <p className="mis-story-stamp">{status}</p>
      </div>
      <DocumentPreview kind={kind} />
    </div>
  </article>;
}

export function MisIntro() {
  const dialog = useRef<HTMLDialogElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const finish = useRef<(() => void) | null>(null);
  const [scene, setScene] = useState(0);
  const resolved = scene === beats.length;

  useEffect(() => {
    const overlay = dialog.current;
    if (!overlay) return;
    const root = document.documentElement;
    const timers: number[] = [];
    let handoffFrame = 0;
    let land: (() => void) | undefined;

    function schedule(callback: () => void, at: number) {
      timers.push(window.setTimeout(callback, at / playbackRate));
    }
    const release = () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(handoffFrame);
      land = undefined;
      if (overlay.open) overlay.close();
      delete overlay.dataset.exiting;
      overlay.style.removeProperty('transform');
      root.classList.remove('mis-intro-pending', 'mis-intro-playing', 'mis-intro-ready');
    };
    function scrollToDemo(duration: number) {
      if (land) {
        land();
        return;
      }

      const demo = document.getElementById(demoId);
      if (!overlay?.open || !demo) {
        release();
        return;
      }

      timers.forEach(clearTimeout);
      const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0;
      const from = window.scrollY;
      const distance = demo.getBoundingClientRect().top - headerHeight;
      const travel = overlay.offsetHeight;

      land = () => {
        release();
        window.scrollTo({ top: from + distance, behavior: 'instant' });
        demo.focus({ preventScroll: true });
      };
      root.classList.add('mis-intro-ready');
      overlay.dataset.exiting = 'true';
      let started: number | undefined;

      const advance = (now: number) => {
        started ??= now;
        const progress = Math.min((now - started) / duration, 1);
        const ease = progress * progress * (3 - 2 * progress);
        window.scrollTo({ top: from + distance * ease, behavior: 'instant' });
        overlay.style.transform = `translate3d(0, ${-travel * ease}px, 0)`;
        if (progress < 1) handoffFrame = requestAnimationFrame(advance);
        else land?.();
      };
      handoffFrame = requestAnimationFrame(advance);
    }
    finish.current = () => scrollToDemo(skipDuration);

    const frame = requestAnimationFrame(() => {
      try {
        overlay.showModal();
      } catch {
        release();
        return;
      }
      root.classList.add('mis-intro-playing');
      root.classList.remove('mis-intro-pending');
      skip.current?.focus({ preventScroll: true });
      beats.slice(1).forEach(({ at }, index) => {
        schedule(() => setScene(index + 1), at);
      });
      schedule(() => {
        setScene(beats.length);
        root.classList.add('mis-intro-ready');
      }, resolutionAt);
      schedule(() => scrollToDemo(handoffDuration), handoffAt);
    });
    window.addEventListener('pagehide', release);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pagehide', release);
      finish.current = null;
      release();
    };
  }, []);

  return <section className="mis-intro-hero" aria-labelledby="mis-product-title">
    <div className="shell mis-story-home">
      <div className="mis-story-stage"><StoryDocument scene={beats.length} isPage /></div>
      <p className="mis-story-subline">Bring academic, administrative and financial work into one management platform.</p>
      <div className="actions">
        <a className="button button-primary" href={`#${demoId}`}>Explore the MIS <ArrowDown size={16} aria-hidden="true" /></a>
        <Link className="button button-outline" href={inquiryHref('mis-analytics', true)}>{walkthrough.label} <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
    </div>
    <dialog ref={dialog} className="mis-intro-dialog" aria-label="Introducing FutureStack MIS" data-resolved={resolved}
      style={{ '--story-playback-rate': playbackRate } as CSSProperties}
      onCancel={(event) => { event.preventDefault(); finish.current?.(); }}
      onClick={(event) => {
        if (event.target instanceof Element && !event.target.closest('.mis-story-document, button')) {
          finish.current?.();
        }
      }}>
      <div className="mis-story-backdrop" aria-hidden="true" />
      <div className="shell mis-story-screen">
        <p className="mis-story-brand"><span className="mis-story-mark" aria-hidden="true" /> MIS &amp; Analytics</p>
        <p className="sr-only">The introduction shows spreadsheets, paper records, email approvals and accreditation reports coming together in FutureStack MIS.</p>
        <div className="mis-story-stage" data-scene={scene}><StoryDocument key={scene} scene={scene} /></div>
        <div className="mis-story-controls">
          <div className="mis-story-progress" aria-hidden="true">
            {[...beats.map(({ title }) => title), headline].map((title, index) => <span key={title} data-complete={index <= scene} />)}
          </div>
          <button ref={skip} type="button" className="mis-story-skip" onClick={() => finish.current?.()}>Skip intro <ArrowDown size={14} aria-hidden="true" /></button>
        </div>
      </div>
    </dialog>
  </section>;
}
