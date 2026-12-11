import { strokes, timing } from './config';

export const clamp = (n: number) => Math.max(0, Math.min(1, n));
export const easeOut = (p: number) => 1 - (1 - p) ** 5;
export const easeInOut = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
export function svgElement<K extends keyof SVGElementTagNameMap>(tag: K, parent: SVGElement) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  parent.appendChild(el);
  return el;
}

// Each fixed segment draws from its starting point by scaling its length.
export function createStrokes(parent: SVGElement) {
  return strokes.map((stroke) => {
    const group = svgElement('g', parent);
    group.setAttribute('fill', stroke.color);
    let length = 0;
    const segments = stroke.points.slice(1).map(([x, y], i) => {
      const [sx, sy] = stroke.points[i];
      const dx = x - sx,
        dy = y - sy,
        len = Math.hypot(dx, dy);
      const origin = svgElement('g', group);
      origin.setAttribute(
        'transform',
        `translate(${sx} ${sy}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`,
      );
      const rect = svgElement('rect', origin);
      rect.setAttribute('width', String(len));
      rect.setAttribute('height', String(stroke.weight));
      rect.setAttribute('y', String(-stroke.weight / 2));
      const start = length;
      length += len;
      return { rect, start, len };
    });
    return (time: number, starts: number[]) => {
      const age = time - starts[stroke.scene] - stroke.delay;
      const exit = clamp(1 - (time - starts[stroke.scene + 1]) / timing.strokeExit);
      const progress = easeInOut(clamp(age / stroke.duration));
      group.style.opacity = String((stroke.fade ? progress : Number(age >= 0)) * exit);
      if (age < 0 || !exit || stroke.fade) return;
      for (const { rect, start, len } of segments)
        rect.setAttribute('transform', `scale(${clamp((progress * length - start) / len)} 1)`);
    };
  });
}
