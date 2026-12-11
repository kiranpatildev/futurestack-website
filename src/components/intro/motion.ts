import { buildTimeline, timing, INTRO_SPEED, logo, POOL, type Bar } from './config';
import { clamp, createStrokes, easeInOut, easeOut, svgElement } from './strokes';

const mix = (a: number, b: number, p: number) => a + (b - a) * p;

function createBar(parent: SVGElement) {
  const group = svgElement('g', parent);
  const layers = Array.from({ length: 2 }, () => {
    const layer = svgElement('g', group),
      body = svgElement('rect', layer),
      tip = svgElement('polygon', layer);
    body.setAttribute('width', '1');
    body.setAttribute('height', '1');
    tip.setAttribute('points', '0,0 1,0 0,1');
    return { layer, body, tip };
  });
  return (from: Bar, to: Bar, p: number) => {
    const opacity = mix(from[6] ?? 1, to[6] ?? 1, p);
    group.style.opacity = String(opacity);
    if (!opacity) return;
    const width = mix(from[2], to[2], p),
      height = mix(from[3], to[3], p);
    const cut = Math.min(width, height * mix(from[5] ?? 0.8, to[5] ?? 0.8, p));
    const x = mix(from[0], to[0], p),
      y = mix(from[1], to[1], p);
    group.setAttribute('transform', `translate(${x} ${y})`);
    layers.forEach(({ layer, body, tip }, i) => {
      const color = i ? to[4] : from[4];
      if (layer.getAttribute('fill') !== color) layer.setAttribute('fill', color);
      layer.style.opacity = String(i ? (from[4] === to[4] ? 0 : p) : 1);
      body.setAttribute('transform', `scale(${width - cut} ${height})`);
      tip.setAttribute('transform', `translate(${width - cut} 0) scale(${cut} ${height})`);
    });
  };
}

export function runIntro(dialog: HTMLDialogElement, mark: HTMLElement, finish: () => void) {
  const stage = dialog.querySelector<SVGSVGElement>('svg')!;
  const slot = dialog.querySelector<HTMLElement>('.intro-slot')!;
  const surface = dialog.querySelector<HTMLElement>('.intro-surface')!;
  const controls = dialog.querySelector<HTMLElement>('.intro-controls')!;
  const pages = Array.from(dialog.querySelectorAll<HTMLElement>('.intro-copy'));
  const ticks = Array.from(dialog.querySelectorAll<HTMLElement>('.intro-ticks i'));
  const world = svgElement('g', stage);
  const strokes = createStrokes(world);
  const bars = Array.from({ length: POOL }, () => createBar(world));
  const size = innerWidth / innerHeight < 0.9 ? 300 : 240;
  const timeline = buildTimeline(size);
  const folded = logo(size);
  let viewport = dialog.getBoundingClientRect(),
    area = slot.getBoundingClientRect(),
    target = mark.getBoundingClientRect();
  const observer = new ResizeObserver(() => {
    viewport = dialog.getBoundingClientRect();
    area = slot.getBoundingClientRect();
    target = mark.getBoundingClientRect();
  });
  [dialog, slot, mark].forEach((el) => observer.observe(el));
  let frame = 0,
    current = -2;
  let lines: HTMLElement[] = [];
  const start = performance.now();
  function paint(now: number) {
    const time = (now - start) * INTRO_SPEED;
    const scene = timeline.starts.filter((t) => t <= time).length - 1;
    const phase = timeline.phases.findLast((p) => p.start <= time) ?? timeline.phases[0];
    const flying = time >= timeline.flight;
    if (scene !== current) {
      dialog.dataset.scene = String(scene);
      dialog.classList.toggle('intro-dark', scene === 3 || scene === 4);
      pages.forEach((page, i) => {
        page.hidden = i !== scene;
      });
      ticks.forEach((tick, i) => {
        tick.style.opacity = String(i === scene ? 1 : i < scene ? 0.45 : 0.2);
      });
      lines = pages[scene]
        ? Array.from(pages[scene].querySelectorAll<HTMLElement>('.intro-line-inner'))
        : [];
      current = scene;
    }
    if (lines.length) {
      const age = time - timeline.starts[scene],
        remaining = timeline.starts[scene + 1] - time;
      lines.forEach((line, i) => {
        const enter = easeOut(clamp((age - i * timing.copyStagger) / timing.copyEnter)),
          exit = clamp(1 - remaining / timing.copyExit);
        line.style.transform = `translateY(${(1 - enter) * 108 - exit * 104}%)`;
        line.style.opacity = String((1 - exit) * clamp(enter * 3));
      });
    }
    const intoSlot =
      easeOut(clamp((time - timeline.starts[0]) / 650)) *
      (1 - easeOut(clamp((time - timeline.starts[7]) / 850)));
    const scale = Math.min(area.width / 620, area.height / 430);
    const cx = mix(viewport.width / 2, area.left + area.width / 2 - viewport.left, intoSlot);
    const cy = mix(viewport.height / 2, area.top + area.height / 2 - viewport.top, intoSlot);
    const ox = cx - scale * mix(400, 433, intoSlot),
      oy = cy - scale * 300;
    world.setAttribute('transform', `translate(${ox} ${oy}) scale(${scale})`);
    for (const draw of strokes) draw(time, timeline.starts);
    if (flying) {
      const age = time - timeline.flight;
      const width = target.width / scale;
      const landed = logo(
        width,
        (target.left - viewport.left - ox) / scale + width / 2,
        (target.top - viewport.top - oy) / scale + width / 2,
      );
      const progress = easeInOut(clamp(age / timing.flight));
      for (let i = 0; i < 3; i++) bars[i](folded[i], landed[i], progress);
      surface.style.opacity = String(1 - clamp((age - timing.fadeDelay) / timing.fade));
      controls.style.opacity = surface.style.opacity;
      if (age >= timing.headlineDelay) document.documentElement.classList.add('intro-landing');
    } else {
      bars.forEach((draw, i) => {
        const dest = phase.to[i],
          delay = (dest[6] ?? 1) > 0 ? phase.stagger * i : 0;
        const p = clamp((time - phase.start - delay) / phase.duration);
        draw(phase.from[i], dest, phase.smooth ? easeInOut(p) : easeOut(p));
      });
    }
    if (time >= timeline.end) finish();
    else frame = requestAnimationFrame(paint);
  }
  paint(start);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    world.remove();
  };
}
