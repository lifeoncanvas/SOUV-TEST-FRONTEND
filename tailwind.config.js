/** @type {import('tailwindcss').Config} */
// "Technical editorial" theme: concrete greys, near-black ink and one signal-orange accent.
// The colour names are kept from the previous parchment theme so every page re-themes without edits:
// ivory = page ground, linen = raised surfaces, champagne = secondary bands, gold = accent, espresso = ink.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#ECEBE8',      // page ground — light concrete
        linen: '#F6F6F4',      // cards, inputs, drawers
        champagne: '#DEDDD9',  // secondary bands
        nude: '#BEBCB7',
        gold: { DEFAULT: '#E4572E', soft: '#F2865F', deep: '#C7401A' }, // signal orange
        espresso: { DEFAULT: '#121212', soft: '#3D3D3D', muted: '#6F6F6F' },
        cocoa: '#151515',
        ink: '#0A0A0A',
      },
      fontFamily: {
        display: ['"Inter Tight"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        luxe: '0.22em',
        wide2: '0.14em',
      },
      maxWidth: { site: '1440px' },
      transitionTimingFunction: { silk: 'cubic-bezier(.22,.61,.36,1)' },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(14px)' }, '100%': { opacity: 1, transform: 'none' } },
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slowZoom: { '0%': { transform: 'scale(1.06)' }, '100%': { transform: 'scale(1)' } },
        drawLine: { '0%': { transform: 'scaleX(0)' }, '100%': { transform: 'scaleX(1)' } },
      },
      animation: {
        fadeUp: 'fadeUp .9s cubic-bezier(.22,.61,.36,1) both',
        fadeIn: 'fadeIn .6s ease both',
        slowZoom: 'slowZoom 2.4s cubic-bezier(.22,.61,.36,1) both',
        drawLine: 'drawLine 1.2s cubic-bezier(.22,.61,.36,1) both',
      },
    },
  },
  plugins: [],
};
