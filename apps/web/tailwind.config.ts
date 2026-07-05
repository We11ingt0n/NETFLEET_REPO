import type { Config } from 'tailwindcss';

/**
 * Design tokens do NexFleet — definidos pelo prompt mestre do produto:
 * tema escuro premium, preto + verde limão, tipografia Inter.
 * Centralizados aqui para que nenhum componente "invente" uma cor fora da paleta.
 */
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        base: {
          DEFAULT: '#0B0B0B', // fundo principal
          raised: '#141414', // superfície de card
          hover: '#1B1B1B', // hover de superfície
        },
        border: {
          DEFAULT: '#232323',
          subtle: '#1A1A1A',
        },
        accent: {
          DEFAULT: '#A6FF00', // verde limão
          dim: '#87CC00', // hover/pressed do acento
          soft: '#A6FF001A', // acento a 10% para fundos sutis (badges, glow)
        },
        ink: {
          DEFAULT: '#FFFFFF',
          secondary: '#9A9A9A',
          tertiary: '#5C5C5C',
        },
        danger: {
          DEFAULT: '#FF5C5C',
          soft: '#FF5C5C1A',
        },
        warning: {
          DEFAULT: '#FFB020',
          soft: '#FFB0201A',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '14px',
        '2xl': '20px',
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(166, 255, 0, 0.25)',
      },
    },
  },
  plugins: [],
};

export default config;
