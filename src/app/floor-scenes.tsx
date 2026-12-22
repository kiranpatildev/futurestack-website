// Local units match the particle stack. Feet sit on y=0 and artwork rises
// into the space between floors. The shared silhouettes stay crisp at any DPR.
export function FloorSymbols() {
  return <svg width="0" height="0" aria-hidden="true" style={{position:'absolute'}}>
    <defs>
      <g id="floor-standing">
        <ellipse cy="1" rx="12" ry="2.4" fill="var(--blue)" opacity=".13"/>
        <circle cy="-37" r="4.3" fill="currentColor"/>
        <path d="M-4-28Q-4-33 0-32Q5-32 5-27L4-17H-5Z" fill="currentColor"/>
        <path d="M-2-18L-4-1H-1M2-18L5-1H8" stroke="currentColor" strokeWidth="3.6"/>
        <path d="M-3-29L-7-22L-4-16" stroke="currentColor" strokeWidth="3"/>
      </g>
      <g id="floor-chair">
        <ellipse cx="4" rx="15" ry="2.7" fill="var(--blue)" opacity=".13"/>
        <path d="M-9-23L-7-12H7M-5-12L-7 0M5-12L7 0" stroke="var(--blue)" strokeWidth="2.1"/>
        <circle cx="2" cy="-31" r="4.3" fill="currentColor"/>
        <path d="M-5-14L-3-23Q-1-29 4-25L5-16L13-15L14-2H10L8-11H-3Q-6-11-5-14" fill="currentColor"/>
        <path d="M11-2H16" stroke="currentColor" strokeWidth="3"/>
      </g>
      <g id="floor-desk" stroke="var(--blue)" strokeWidth="1.8">
        <path d="M9-18L24-21.5L53-15L38-11.5Z" fill="var(--paper)"/>
        <path d="M11-17V-2M38-11V5M51-14V1"/>
      </g>
    </defs>
  </svg>;
}

function Presenter() {
  return <>
    <use href="#floor-standing"/>
    <path className="floor-point" d="M3-28L11-23L20-29" stroke="currentColor" strokeWidth="3.2"/>
  </>;
}

function Workstation({ task }: {task:'paper'|'tutor'|'code'}) {
  return <>
    <use href="#floor-chair"/>
    <use href="#floor-desk"/>
    {task==='paper' ? <path d="M14-18L23-20L36-17L27-15Z" stroke="var(--blue)" fill="white"/> :
      <g transform="translate(24 -34) skewY(13)" stroke="var(--blue)" strokeWidth="1.8">
        <path d="M11 15V20M6 20H16"/>
        <rect width="22" height="15" rx="1" fill="var(--paper)"/>
        <path d={task==='code'?'M8 4L4 8L8 11M14 4L18 8L14 11':'M4 4H14M4 8H18M4 11H10'}/>
      </g>}
    <g className="floor-write">
      <path d="M3-24L9-18H18" stroke="currentColor" strokeWidth="3.3"/>
      {task==='paper' && <path d="M16-24L21-17" stroke="var(--detail)" strokeWidth="2.5"/>}
    </g>
  </>;
}

function Walker() {
  return <g className="floor-walk">
    <ellipse cy="1" rx="12" ry="2" fill="var(--blue)" opacity=".13"/>
    <circle cx="2" cy="-36" r="4.2" fill="currentColor"/>
    <path d="M-1-28L-3-18" stroke="currentColor" strokeWidth="8"/>
    <g stroke="currentColor" strokeWidth="3.2">
      <path className="floor-stride" d="M-3-18L-1-9L0-1H3"/>
      <path className="floor-stride back-leg" d="M-3-18L-4-9L-7-1H-4"/>
      <path className="floor-swing" d="M-2-28L-6-20L1-16"/>
      <path className="floor-reply" d="M1-28L5-21L11-19"/>
    </g>
  </g>;
}

// The two routes follow the front edges of a plate. A visitor stops beside
// a colleague, who either shows a document or walks over to meet them.
function Colleague({folder=false}:{folder?:boolean}) {
  return <>
    <use href="#floor-standing"/>
    <g className="floor-greet">
      <path d="M3-28L9-22L15-25" stroke="currentColor" strokeWidth="3"/>
      {folder && <path d="M10-23L13-34L21-32L18-21Z" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.8"/>}
    </g>
  </>;
}

function Meeting({slug,left}:{slug:string;left:boolean}) {
  // Leave the centre of the roof clear for the brand mark.
  if(slug==='mis-analytics')return <g transform="translate(145 6) scale(.82)">
    <Colleague/>
    <use href="#floor-standing" transform="translate(36 -8) scale(-1 1)"/>
  </g>;

  const together=slug==='student-performance-ai'||slug==='ai-student-tutor';
  const folder=slug==='digital-evaluation'||slug==='ai-assessment';
  const start=folder?24:36;
  const finish=start+106;
  return <g transform={left?'scale(-1 1)':undefined}>
    <g transform={`translate(${start} ${41-start*.232}) scale(.9)`}>
      <g className={together?'floor-short-route':undefined}><Walker/></g>
    </g>
    <g transform={`translate(${finish} ${41-finish*.232}) scale(-.9 .9)`} color="var(--blue)">
      {together?<g className="floor-return-route"><Walker/></g>:<Colleague folder={folder}/>}
    </g>
  </g>;
}

function Activity({slug}:{slug:string}) {
  switch(slug){
    case 'mis-analytics':
      return <>
        <Presenter/>
        <g transform="translate(22 -38) skewY(13)" stroke="var(--blue)" strokeWidth="2">
          <rect width="46" height="26" rx="2" fill="var(--paper)"/>
          <path d="M23 26V36M17 36H30"/>
          <path d="M6 19V13M24 19V10" strokeWidth="4"/>
          <path className="floor-bars" d="M15 19V7M33 19V4" strokeWidth="4"/>
        </g>
      </>;
    case 'digital-evaluation':
      return <>
        <Workstation task="paper"/>
        <g transform="translate(38 -40) skewY(-13)" stroke="var(--blue)" strokeWidth="1.8">
          <rect width="18" height="22" rx="1" fill="var(--paper)"/>
          <path d="M4 5H14M4 10H10"/>
          <path className="floor-confirm" d="M9 16L13 20L22 10" stroke="var(--detail)" strokeWidth="3.1"/>
        </g>
      </>;
    case 'ai-assessment':
      return <>
        <Presenter/>
        <g transform="translate(22 -38) skewY(13)" stroke="var(--blue)" strokeWidth="2">
          <rect width="27" height="34" rx="2" fill="var(--paper)"/>
          <path d="M6 7H19M6 13H16M6 19H20M6 25H12"/>
          <path className="floor-confirm" d="M17 25L23 31L35 17" stroke="var(--detail)" strokeWidth="3.5"/>
        </g>
      </>;
    case 'student-performance-ai':
      return <>
        <Presenter/>
        <g transform="translate(22 -40) skewY(-13)" stroke="var(--blue)" strokeWidth="2">
          <rect width="53" height="29" rx="1.5" fill="var(--paper)"/>
          <path d="M5 22L16 10L27 18L44 6M5 29V37M48 29V37"/>
          <circle className="floor-confirm" cx="27" cy="18" r="3.7" fill="var(--detail)" stroke="none"/>
        </g>
        <use href="#floor-standing" transform="translate(88 -20) scale(-.95 .95)"/>
      </>;
    case 'ai-student-tutor':
      return <>
        <Workstation task="tutor"/>
        <g transform="translate(51 -27) skewY(13)">
          <g className="floor-chat">
            <path d="M0 0H25V15H8L2 20V15H0Z" stroke="var(--blue)" strokeWidth="2" fill="var(--paper)"/>
            <path d="M6 7.5H6.1M12 7.5H12.1M18 7.5H18.1" stroke="var(--blue)" strokeWidth="3"/>
          </g>
        </g>
      </>;
    case 'intelligent-school':
      return <>
        <Presenter/>
        <g transform="translate(22 -40) skewY(-13)" stroke="var(--blue)" strokeWidth="2">
          <rect width="40" height="25" rx="1.5" fill="var(--paper)"/>
          <path d="M6 6H20M6 12H14M21 19L28 7L35 19Z"/>
        </g>
        {[81,106].map(x=><g key={x} transform={`translate(${x} ${-x*.232}) scale(-.8 .8)`}>
          <use href="#floor-chair"/><path d="M2-23L10-18H18" stroke="currentColor" strokeWidth="3"/>
        </g>)}
      </>;
    case 'custom-software':
      return <>
        <Workstation task="code"/>
        <g transform="translate(67 15) scale(-1 1)"><Presenter/></g>
      </>;
  }
}

// Stagger the teams across the front edges, leaving the roof mark clear.
const locations = [-184, 77, -126, 21, -91, 38, -109];
export function FloorScene({index,slug}:{index:number;slug:string}) {
  const x=locations[index];
  const baseline=slug==='digital-evaluation'?33:41;
  return <svg className="floor-scene" viewBox="-300 -80 600 160" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <g className="floor-lift">
      <g transform={`translate(${x} ${baseline-Math.abs(x)*.232})`}>
        <g className="floor-team"><Activity slug={slug}/></g>
      </g>
      <Meeting slug={slug} left={x>0}/>
    </g>
  </svg>;
}
