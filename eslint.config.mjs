import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const config = [
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Static export without the image optimizer: plain <img> is intentional (see README).
      '@next/next/no-img-element': 'off',
    },
  },
  {
    ignores: ['.claude/**', '.next/**', 'out/**', 'worker/**', '.wrangler/**', 'node_modules/**', 'design/**', 'public/vendor/**', 'scripts/**', 'next-env.d.ts'],
  },
];

export default config;
