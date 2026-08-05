import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      // Cores vêm de CSS vars para o admin poder trocar o tema em runtime.
      // O formato "r g b" é o que o <alpha-value> do Tailwind precisa.
      colors: {
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        neon: {
          purple: 'rgb(var(--c-purple) / <alpha-value>)',
          cyan: 'rgb(var(--c-cyan) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        neon: '0 0 0 1px rgb(var(--c-purple) / .45), 0 0 24px -6px rgb(var(--c-purple) / .55)',
        'neon-cyan': '0 0 0 1px rgb(var(--c-cyan) / .45), 0 0 24px -6px rgb(var(--c-cyan) / .55)',
      },
      keyframes: {
        drift: {
          '0%, 100%': { transform: 'translate3d(0,0,0) scale(1)' },
          '50%': { transform: 'translate3d(-4%, 3%, 0) scale(1.08)' },
        },
        pulseRing: {
          '0%, 100%': { opacity: '0.65' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        drift: 'drift 18s ease-in-out infinite',
        pulseRing: 'pulseRing 3.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
