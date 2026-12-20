import { memo } from 'react';

// Keep tiny previews legible without repeating the full sheet and all its text.
export const ScriptSheet = memo(function ScriptSheet({ page, miniature = false }: { page: number; miniature?: boolean }) {
  const parallel = page === 1;
  if (miniature) return <svg viewBox="0 0 60 48" className="de-sheet" aria-hidden="true">
    <path fill="white" d="M0 0H60V48H0Z" />
    <path stroke="#dce5ee" d="M0 6H60M0 12H60M0 28H60M0 35H60M0 42H60M6 6V48" />
    <path fill="none" stroke="#204a98" strokeWidth=".8" d={parallel
      ? 'M12 20h7v-4h20v8H19v-4m20 0h8M9 34h24M11 40h14'
      : 'M13 19v-3h8l2-2 2 4 2-2h5l2-2 2 4 2-2h7v9H13v-4M9 33h21M9 37h26M12 41h13'} />
  </svg>;
  return <svg viewBox="0 0 460 364" className="de-sheet"
    role="img" aria-label={
      parallel ? 'Sample answer 2. Two parallel loads of 6 and 3 ohms give 2 ohms in total.' :
      'Sample answer 1. A 12 volt source across 4 and 2 ohms in series gives 2 amperes.'}>
    <rect width="460" height="364" fill="white" />
    <g fill="#3a4150" fontSize="13" letterSpacing="1">
      <text x="24" y="29">ELECTRICAL ENGINEERING</text>
      <text x="434" y="29" textAnchor="end">EE / 0{page + 1}</text>
    </g>
    <path d="M0 44H460 M0 90H460 M0 122H460 M0 154H460 M0 186H460 M0 218H460 M0 250H460 M0 282H460 M0 314H460 M0 346H460" stroke="#dce5ee" />
    <path d="M48 44V364" stroke="#efc9cd" />
    <text x="17" y="73" fontSize="16">Q{page + 1}</text>
    <text x="63" y="73" fontSize="16">{parallel ? 'Find the equivalent resistance.' : 'Calculate the current through the circuit.'}</text>
    <g fill="none" stroke="#204a98" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" transform="rotate(-1 220 210)">
      {parallel ? <>
        <path d="M92 169l53 -1 -1 -31 51 1 6 -10 11 21 11 -22 10 21 9 -11 62 1 2 64 -60 -1 -7 9 -11 -21 -9 22 -11 -20 -10 12 -53 -2 0 -33 M306 170l57 -1" />
        <path d="M145 166a2 2 0 1 0 1 3 M305 169a2 2 0 1 0 2 3" strokeWidth="4" />
      </> : <>
        <path d="M102 169l1 -34 52 2 6 -12 10 22 12 -22 8 22 8 -12 50 2 7 -11 9 22 11 -23 9 22 6 -11 59 1 -2 78 -246 -2 0 -31 M79 168l44 1 M92 181l20 1 M335 179l13 13 12 -16" />
        <path d="M116 154h11m-5 -5l-1 10m-5 34l10 1" />
      </>}
      <path d="M69 303l9 8 16 -19 M107 320q52 -4 114 -1" />
    </g>
    <g fill="#204a98" fontFamily="var(--serif)" fontSize="20" transform="translate(30 0) skewX(-7)">
      {parallel ? <>
        <text x="178" y="117">6 Ω</text><text x="181" y="234">3 Ω</text>
        <text x="65" y="275">1 / R = 1 / 6 + 1 / 3 = 1 / 2</text><text x="110" y="309">R = 2 Ω</text>
      </> : <>
        <text x="144" y="116">4 Ω</text><text x="241" y="116">2 Ω</text><text x="124" y="179">12 V</text><text x="360" y="194">I</text>
        <text x="65" y="245">R = 4 + 2 = 6 Ω</text><text x="65" y="277">I = V / R = 12 / 6</text><text x="111" y="309">I = 2 A</text>
      </>}
    </g>
  </svg>;
});
