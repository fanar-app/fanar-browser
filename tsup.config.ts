import { defineConfig } from 'tsup'

export default defineConfig([
  {
    entry: { index: 'src/index.ts' },
    format: ['esm', 'cjs'],
    dts: true,
    clean: true,
    sourcemap: true,
  },
  {
    entry: { fanar: 'src/cdn.ts' },
    format: ['iife'],
    dts: false,
    clean: false,
    sourcemap: false,
    minify: false,
    outExtension: () => ({ js: '.js' }),
  },
])
