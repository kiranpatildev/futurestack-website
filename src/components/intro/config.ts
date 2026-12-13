// Durations are reference-clock milliseconds. This is the playback rate for the entire sequence.
export const INTRO_SPEED = 1.36;
export const ink = '#141413',
  paper = '#FAF9F6',
  blue = '#0007CB',
  orange = '#FF5600';
export const scenes = [
  {
    label: '01 · MIS & Analytics',
    title: 'See your whole institution.',
    sub: 'Academic, administrative and financial work in one platform.',
  },
  {
    label: '02 · Digital Evaluation',
    title: 'Evaluate with clarity.',
    sub: 'On-screen marking with rubrics, moderation and audit trails.',
  },
  {
    label: '03 · Intelligent School',
    title: 'Every school, connected.',
    sub: 'Administration, classrooms and parents in one place.',
  },
  {
    label: '04 · Student Performance AI',
    title: 'Spot learning gaps early.',
    sub: 'Insights that teachers can act on.',
  },
  {
    label: '05 · AI Assessment',
    title: 'AI drafts. People approve.',
    sub: 'Curriculum-aligned papers, reviewed by educators.',
  },
  {
    label: '06 · AI Student Tutor',
    title: 'One step at a time.',
    sub: 'Guidance that supports teaching, never replaces it.',
  },
  {
    label: 'Enterprise solutions',
    title: '...and more, built around you.',
    sub: 'Custom software and AI for your organization.',
  },
] as const;

export type Bar = [
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
  cut?: number,
  opacity?: number,
];
export const POOL = 20;
export const timing = {
  // Give each product the same reading time. Part of every beat holds its finished drawing.
  sceneBeat: 2150,
  drawingFraction: 0.68,
  opening: 1400,
  closingHold: 45,
  strokeExit: 250,
  flight: 950,
  fadeDelay: 150,
  fade: 800,
  headlineDelay: 450,
  handoffCleanup: 2380,
} as const;
export const square = (x: number, y: number, size: number, color: string): Bar => [
  x,
  y,
  size,
  size,
  color,
  0,
];
export function logo(size: number, cx = 400, cy = 300): Bar[] {
  return [1, 0.7, 0.4].map((width, i) => [
    cx - size / 2,
    cy - size / 2 + i * size * 0.375,
    width * size,
    size / 4,
    ink,
  ]);
}
export function buildTimeline(size: number) {
  const phases: {
    start: number;
    end: number;
    duration: number;
    stagger: number;
    scene: number;
    smooth: boolean;
    from: Bar[];
    to: Bar[];
  }[] = [];
  const starts: number[] = [];
  let time = 250,
    scene = -1;
  const hidden: Bar = [-300, 300, 0, 30, ink, 0.8, 0];
  let previous: Bar[] = Array.from({ length: POOL }, (_, i) => logo(size, 400 - 520)[i] ?? hidden);
  function move(target: Bar[], duration: number, stagger = 0, smooth = false) {
    const visible = previous.filter((b) => (b[6] ?? 1) > 0.01);
    const from = previous.map((b, i): Bar => {
      if (!target[i] || (b[6] ?? 1) > 0.01 || !visible.length) return b;
      const [x, y, w, h, c, k] = visible[i % visible.length];
      return [x, y, w, h, c, k, 0];
    });
    const to = from.map((b, i): Bar => target[i] ?? [b[0], b[1], 0, b[3], b[4], b[5], 0]);
    const end = time + duration + (target.length - 1) * stagger;
    phases.push({ start: time, end, duration, stagger, scene, smooth, from, to });
    previous = to;
    time = end;
  }
  function next() {
    scene++;
    starts.push(time);
  }
  move(logo(size), 900, 140);
  time += 420;
  next();
  move(
    [
      ...[360, 300, 250, 200, 140, 90].map((w, i): Bar => [220, 172 + 46 * i, w, 26, ink]),
      square(596, 179, 12, blue),
    ],
    650,
    35,
  );
  time += 380;
  next();
  move(
    [
      ...[190, 176, 190, 140, 190, 100].map((w, i): Bar => [
        258,
        168 + 28 * i,
        w,
        10,
        ink,
        0.8,
        0.3,
      ]),
      ...[150, 100, 170].map((w, i): Bar => [540, 186 + 64 * i, w, 14, ink]),
    ],
    650,
    30,
  );
  time += 380;
  next();
  const corners = [
    [230, 170],
    [570, 170],
    [230, 430],
    [570, 430],
  ];
  const hubs: Bar[] = [
    [340, 280, 120, 40, ink],
    ...corners.map(([x, y]): Bar => [x - 50, y - 14, 100, 28, ink]),
  ];
  move([...hubs, ...corners.map(() => square(394, 294, 12, blue))], 600, 40);
  move([...hubs, ...corners.map(([x, y]) => square(x - 6, y - 6, 12, blue))], 600, 70, true);
  time += 250;
  next();
  const base: Bar = [170, 470, 480, 6, paper];
  move([base], 650);
  time += 350;
  move(
    [
      base,
      square(434, 424, 12, orange),
      [458, 448, 110, 10, paper, 0.8, 0.4],
      [458, 464, 70, 10, paper, 0.8, 0.4],
      square(624, 254, 12, orange),
    ],
    500,
    60,
  );
  time += 450;
  next();
  function rows(approved: number): Bar[] {
    const list: Bar[] = [];
    [300, 260, 320, 240, 280, 200].forEach((w, i) => {
      list.push(
        [250, 164 + 46 * i, w, 16, i < approved ? paper : orange],
        square(214, 165 + 46 * i, 14, i < approved ? paper : '#605f5c'),
      );
    });
    return [...list, square(184, 163 + 46 * Math.min(approved, 5), 18, paper)];
  }
  move(rows(0), 700, 55);
  time += 150;
  for (let row = 1; row <= 6; row++) move(rows(row), 210, 0, true);
  time += 300;
  next();
  function stair(step: number): Bar[] {
    const bars: Bar[] = Array.from({ length: 5 }, (_, i) => [
      150 + 100 * i,
      410 - 56 * i,
      110,
      26,
      ink,
    ]);
    bars.push(square(166 + 100 * step, 388 - 56 * step, 14, blue));
    if (step >= 2) bars.push(square(204 + 100 * step, 356 - 56 * step, 10, orange));
    return bars;
  }
  move(stair(0), 650, 50);
  for (let i = 1; i < 5; i++) {
    move(stair(i), 320, 0, true);
    time += 60;
  }
  time += 280;
  next();
  move(
    Array.from({ length: POOL }, (_, i) => [
      145 + (i % 5) * 105 + (i % 3) * 8,
      148 + Math.floor(i / 5) * 76 + ((i * 13) % 34),
      40 + ((i * 19) % 62),
      11 + ((i * 7) % 18),
      i === 16 ? orange : ink,
      0.8,
      0.45 + (i % 4) * 0.18,
    ]),
    660,
    22,
  );
  time += 460;
  next();
  move(logo(size), 850, 70);
  time += 260;
  return { phases, starts, flight: time, end: time + timing.flight };
}

type Point = readonly [number, number];
type Stroke = {
  scene: number;
  points: Point[];
  color: string;
  weight: number;
  delay: number;
  duration: number;
  fade?: boolean;
};
export const strokes: Stroke[] = [];
function line(
  scene: number,
  points: Point[],
  color: string,
  weight: number,
  delay: number,
  duration: number,
  fade = false,
) {
  strokes.push({ scene, points, color, weight, delay, duration, fade });
}
line(
  0,
  [
    [204, 160],
    [204, 440],
  ],
  ink,
  2,
  150,
  500,
);
[324, 444, 564].forEach((x, i) =>
  line(
    0,
    [
      [x, 160],
      [x, 440],
    ],
    '#d3cec6',
    1.5,
    250 + 90 * i,
    500,
  ),
);
line(
  1,
  [
    [230, 136],
    [470, 136],
    [470, 466],
    [230, 466],
    [230, 136],
  ],
  ink,
  2,
  0,
  700,
);
[186, 250, 314].forEach((y, i) =>
  line(
    1,
    [
      [540, y + 7],
      [730, y + 7],
    ],
    '#d3cec6',
    14,
    250 + 80 * i,
    400,
    true,
  ),
);
line(
  1,
  [
    [546, 392],
    [566, 412],
    [606, 362],
  ],
  blue,
  6,
  650,
  450,
);
(
  [
    [230, 170],
    [570, 170],
    [230, 430],
    [570, 430],
  ] as Point[]
).forEach((point, i) => line(2, [[400, 300], point], ink, 2, 280 + 80 * i, 600));
line(
  3,
  [
    [190, 380],
    [270, 350],
    [340, 330],
    [400, 360],
    [440, 430],
    [490, 400],
    [560, 380],
    [620, 395],
  ],
  paper,
  3,
  350,
  900,
);
const recovery: Point[] = Array.from({ length: 25 }, (_, i) => {
  const t = i / 24,
    a = 1 - t;
  return [
    a ** 3 * 440 + 3 * a * a * t * 490 + 3 * a * t * t * 540 + t ** 3 * 630,
    a ** 3 * 430 + 3 * a * a * t * 420 + 3 * a * t * t * 330 + t ** 3 * 260,
  ];
});
line(3, recovery, orange, 3, 1250, 550);
