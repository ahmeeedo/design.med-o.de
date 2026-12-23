/**
 * ESLint flat config: the Next.js rules with Core Web Vitals and TypeScript, as the Next.js docs set it up.
 * `npm run lint` fails on any warning.
 */
import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores(['.next/**', 'out/**', 'build/**', 'generated/**', 'next-env.d.ts']),
]);
