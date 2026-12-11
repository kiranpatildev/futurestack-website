import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
    deviceSizes: [320, 480, 640, 960, 1248, 1536],
    imageSizes: [48, 96, 160],
  },
};

export default config;
