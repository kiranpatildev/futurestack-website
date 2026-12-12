import { buildTimeline, timing, INTRO_SPEED, logo, POOL, scenes, type Bar } from './config';
import { clamp, createStrokes, easeInOut, easeOut, svgElement } from './strokes';

// Optical centres of the seven drawings in the reference's 800 x 600 artboard.
const centres = [
  [406, 300],
  [480, 301],
  [400, 300],
  [410, 370],
  [382, 285],
  [405, 300],
  [408, 282],
];

export interface IntroPlayer {
  toggle(): void;
  inspect(index: number): void;
  stop(): void;
}

const mix = (a: number, b: number, p: number) => a + (b - a) * p;

function createBar(parent: SVGElement) {
  const group = svgElement('g', parent);
  const layers = Array.from({ length: 2 }, () => {
    const layer = svgElement('g', group),
      body = svgElement('rect', layer),
      tip = svgElement('polygon', layer);
    body.setAttribute('width', '1');
    body.setAttribute('height', '1');
    // Slightly overlap the body to avoid a hairline where the two fills meet.
    tip.setAttribute('points', '-.04,0 1,0 0,1 -.04,1');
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

export function runIntro(
  dialog: HTMLDialogElement,
  mark: HTMLElement,
  finish: () => void,
  onPause: (paused: boolean) => void,
): IntroPlayer {
  const stage = dialog.querySelector<SVGSVGElement>('.intro-stage')!;
  const slot = dialog.querySelector<HTMLElement>('.intro-slot')!;
  const surface = dialog.querySelector<HTMLElement>('.intro-surface')!;
  const controls = dialog.querySelector<HTMLElement>('.intro-controls')!;
  const pages = Array.from(dialog.querySelectorAll<HTMLElement>('.intro-copy'));
  const ticks = Array.from(dialog.querySelectorAll<HTMLElement>('.intro-ticks button'));
  const world = svgElement('g', stage);
  const strokes = createStrokes(world);
  const bars = Array.from({ length: POOL }, () => createBar(world));
  const size = innerWidth / innerHeight < 0.9 ? 300 : 240;
  const timeline = buildTimeline(size);
  const folded = logo(size);
  let viewport = dialog.getBoundingClientRect(),
    area = slot.getBoundingClientRect(),
    target = mark.getBoundingClientRect();
  let elapsed = 0;
  let last = performance.now();
  let paused = false;
  let frame = 0;
  let current = -2;
  const finaleStart = timing.opening + scenes.length * timing.sceneBeat;

  const observer = new ResizeObserver(() => {
    viewport = dialog.getBoundingClientRect();
    area = slot.getBoundingClientRect();
    target = mark.getBoundingClientRect();
    if (paused) render();
  });
  [dialog, slot, mark, dialog.querySelector('.intro-editorial')!].forEach((el) =>
    observer.observe(el),
  );
  function render() {
    const beat = (elapsed - timing.opening) / timing.sceneBeat;
    const scene = Math.max(-1, Math.min(scenes.length, Math.floor(beat)));
    let time: number;
    if (scene < 0) {
      time = (elapsed / timing.opening) * timeline.starts[0];
    } else if (scene === scenes.length) {
      time = timeline.starts[scene] + elapsed - finaleStart;
    } else {
      const start = timeline.starts[scene];
      const rest = timeline.starts[scene + 1] - timing.closingHold;
      time = mix(start, rest, clamp((beat - scene) / timing.drawingFraction));
    }
    const phase = timeline.phases.findLast((p) => p.start <= time) ?? timeline.phases[0];
    const flying = time >= timeline.flight;
    if (scene !== current) {
      dialog.dataset.scene = String(scene);
      dialog.classList.toggle('intro-dark', scene === 3 || scene === 4);
      pages.forEach((page, i) => {
        page.toggleAttribute('data-visible', i === scene);
      });
      ticks.forEach((tick, i) => {
        if (i === scene) tick.setAttribute('aria-current', 'step');
        else tick.removeAttribute('aria-current');
        tick.dataset.done = String(i < scene);
      });
      current = scene;
    }
    const intoSlot =
      easeOut(clamp((elapsed / timing.opening - 0.56) / 0.44)) *
      (1 - easeOut(clamp((time - timeline.starts[7]) / 850)));
    const scale = Math.min(area.width / 620, area.height / 430);
    const cx = mix(viewport.width / 2, area.left + area.width / 2 - viewport.left, intoSlot);
    const cy = mix(
      viewport.height / 2,
      area.top + area.height / 2 + 20 * scale - viewport.top,
      intoSlot,
    );
    const previous = centres[scene - 1] ?? [400, 300];
    const centre = centres[scene] ?? [400, 300];
    const shift = easeOut(clamp((time - (timeline.starts[scene] ?? 0)) / 580));
    const ox = cx - scale * mix(previous[0], centre[0], shift);
    const oy = cy - scale * mix(previous[1], centre[1], shift);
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
      surface.style.opacity = '1';
      controls.style.opacity = '1';
      document.documentElement.classList.remove('intro-landing');
      bars.forEach((draw, i) => {
        const dest = phase.to[i],
          delay = (dest[6] ?? 1) > 0 ? phase.stagger * i : 0;
        const p = clamp((time - phase.start - delay) / phase.duration);
        draw(phase.from[i], dest, phase.smooth ? easeInOut(p) : easeOut(p));
      });
    }
    return time >= timeline.end;
  }

  function advance(now: number) {
    // A background tab should resume where its viewer left it.
    elapsed += Math.min(now - last, 100) * INTRO_SPEED;
    last = now;
    if (render()) finish();
    else frame = requestAnimationFrame(advance);
  }

  function setPaused(value: boolean) {
    cancelAnimationFrame(frame);
    paused = value;
    onPause(paused);
    if (!paused) {
      last = performance.now();
      frame = requestAnimationFrame(advance);
    }
  }

  render();
  frame = requestAnimationFrame(advance);
  return {
    toggle() {
      setPaused(!paused);
    },
    inspect(index) {
      if (index < 0 || index >= scenes.length) return;
      setPaused(true);
      elapsed = timing.opening + (index + 0.8) * timing.sceneBeat;
      render();
    },
    stop() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      world.remove();
    },
  };
}
