import type { ImageLoaderProps } from 'next/image';

const heroWidths = [320, 480, 640, 960, 1248, 1536];

export default function imageLoader({ src, width }: ImageLoaderProps) {
  if (src === '/images/futurestack-architecture.webp') {
    const availableWidth = heroWidths.find((size) => size >= width) ?? 1536;
    return `/images/futurestack-architecture-${availableWidth}.webp`;
  }
  if (src.startsWith('/images/evaluation/')) {
    const availableWidth = [160, 520, 960].find((size) => size >= width) ?? 960;
    return src.replace(/\.webp$/, `-${availableWidth}.webp`);
  }
  return src;
}
