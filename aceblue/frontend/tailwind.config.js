/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#04060B',
          950: '#04060B',
          900: '#070A14',
          800: '#0B0F1C',
          700: '#10162A',
        },
        accent: {
          DEFAULT: '#2F5FFF',
          light: '#5C84FF',
          dark: '#15306E',
          glow: '#3D6CFF',
        },
        muted: '#8A93A6',
      },
      fontFamily: {
        display: ['"Archivo Black"', 'Arial Black', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'radial-glow':
          'radial-gradient(circle at 50% 0%, rgba(47,95,255,0.18), rgba(4,6,11,0) 55%)',
        'accent-gradient': 'linear-gradient(135deg, #5C84FF 0%, #2F5FFF 45%, #15306E 100%)',
      },
      boxShadow: {
        glow: '0 0 40px rgba(47, 95, 255, 0.25)',
        card: '0 1px 0 rgba(255,255,255,0.04) inset',
      },
    },
  },
  plugins: [],
};
