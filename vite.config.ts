import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// Served from https://harsh774.github.io/emi-calculator/, so built asset URLs need the repo name in front.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/emi-calculator/' : '/',
  plugins: [react()],
  test: {
    environment: 'jsdom', setupFiles: './src/setupTests.ts', globals: true,
    include: ['src/**/*.test.{ts,tsx}'],
  },
}))
