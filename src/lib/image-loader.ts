import type { ImageLoaderProps } from 'next/image';

const heroWidths = [320, 480, 640, 960, 1248, 1536];

export default function imageLoader({ src, width }: ImageLoaderProps) {
  if (src === '/images/futurestack-architecture.webp') {
    const availableWidth = heroWidths.find((size) => size >= width) ?? 1536;
    return `/images/futurestack-architecture-${availableWidth}.webp`;
  }
  return src;
}
