/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: 'var(--brand)',
        'brand-light': 'var(--brand-light)',
        'accent-red': 'var(--accent-red)',
        'accent-orange': 'var(--accent-orange)',
        'accent-green': 'var(--accent-green)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        'surface-3': 'var(--surface-3)',
        'text-primary': 'var(--text-primary)',
        muted: 'var(--muted)',
        navy: {
          50: '#f0f3f8',
          100: '#d8dde4',
          200: '#b7cbd8',
          300: '#879ac1',
          400: '#5769aa',
          500: '#435f9c',
          600: '#27385c',
          700: '#1a2540',
          800: '#111a2e',
          900: '#0a1020',
        },
        'band-superior': '#435f9c',
        'band-high': '#acc673',
        'band-average': '#ed9e72',
        'band-low': '#e28383',
        'band-below': '#e55e5e',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        pixel: ['"Silkscreen"', 'monospace'],
      },
    },
  },
  plugins: [],
};
