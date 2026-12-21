import type { Product } from '@/data/catalog';

function Check() {
  return <path d="M-7 0 -2 5 8 -6" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />;
}

function DocumentScene({ marking }: { marking: boolean }) {
  return <g transform="skewX(-12)">
    <path d="M-37 -32H28L41 -19V39H-37Z" fill="var(--accent-line)" />
    <path d="M-40 -36H25L37 -24V35H-40Z" fill="white" stroke="currentColor" strokeWidth="2.5" />
    <path d="M25 -36V-24H37M-30 -24H5" stroke="currentColor" strokeWidth="3" fill="none" />
    {[-11, 4, 19].map(y => <g key={y} transform={`translate(-29 ${y})`}>
      <g className={marking ? undefined : 'scene-item'}>
        {marking
          ? <path d="M0 2Q10 -9 7 1T19 0Q21 8 36 -1" strokeWidth="2.1" stroke="var(--demo-chrome)" fill="none" />
          : <path d="M0 0H5M11 0H45" stroke="currentColor" strokeWidth="4" />}
      </g>
      {marking && <g className="scene-item"><g transform="translate(52 0)" color="var(--orange)"><Check /></g></g>}
    </g>)}
    {!marking && <g transform="translate(45 4)">
      <g className="scene-approval">
        <circle r="21" fill="currentColor" stroke="white" strokeWidth="3" />
        <g fill="white"><circle cx="-4" cy="-5" r="5" /><path d="M-14 10a10 9 0 0 1 20 0Z" /></g>
        <g transform="translate(11 6)"><circle fill="var(--demo-chrome)" r="11" /><g color="white"><Check /></g></g>
      </g>
    </g>}
  </g>;
}

function Blocks({ steps }: { steps: boolean }) {
  const heights = steps ? [12, 26, 42] : [19, 34, 25, 46, 55];
  const w = steps ? 31 : 15;
  return <g transform={steps ? 'translate(-48 12)' : 'translate(-48 24)'}>
    {heights.map((h, i) => <g key={i} transform={`translate(${i * (w + 5)} ${i * (steps ? -2 : -1)})`}>
      <g className="scene-item">
        <path fill="currentColor" d={`M0 0V-${h}h${w}v${h}Z`} />
        <path fill="var(--demo-chrome)" d={`M${w} 0l9 -6v-${h}l-9 6Z`} />
        <path fill="var(--accent-line)" d={`M0 -${h}l9 -6h${w}l-9 6Z`} />
      </g>
    </g>)}
    {steps && <circle className="scene-learner" cx="89" cy="-56" r="6" fill="var(--orange)" />}
  </g>;
}

export function StackScene({ slug }: { slug: Product['slug'] | 'custom' }) {
  switch (slug) {
    case 'mis-analytics':
    case 'ai-student-tutor':
      return <Blocks steps={slug === 'ai-student-tutor'} />;
    case 'digital-evaluation':
    case 'ai-assessment':
      return <DocumentScene marking={slug === 'digital-evaluation'} />;
    case 'student-performance-ai':
      return <g transform="matrix(1 .26 -.7 .74 -26 -39)">
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i % 4 * 22} y={Math.floor(i / 4) * 22}
          width="18" height="18" rx="3" fill={i === 6 ? '#f6a516' : 'currentColor'}
          opacity={i % 4 === 1 ? .54 : 1} className={i === 6 ? 'scene-spot' : undefined} />)}
      </g>;
    case 'intelligent-school':
      return <g stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
        <path d="M-48 11 0 -19 48 11 0 31Z" strokeDasharray="4 3" fill="none" />
        {[-48, 0, 48].map(x => <g key={x} transform={`translate(${x} ${x ? 8 : -21})`}>
          <g className="scene-item">
            <rect x="-17" y="-13" width="34" height="22" rx="2" fill="white" />
            <path d="M-11 -6H8M-11 0H1" />
            <path d="M-10 15a10 6 0 0 1 20 0Z" fill="currentColor" />
            <circle cy="7" r="4.5" fill="currentColor" stroke="white" strokeWidth="1.5" />
          </g>
        </g>)}
      </g>;
    case 'custom':
      return <g transform="skewX(-16)" fill="none" stroke="currentColor" strokeWidth="2.5">
        <rect x="-53" y="-30" width="106" height="60" rx="3" strokeDasharray="5 4" />
        <path className="scene-item" d="M-43 -19H43M-43 -9H-17V19H-43Z" />
        <path className="scene-item" d="M-6 -9H43V4H-6ZM-6 15H25" />
      </g>;
  }
}
