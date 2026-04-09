/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        neon: {
          blue: '#00d4ff',
          purple: '#8b5cf6',
          cyan: '#06ffd4',
          pink: '#ff006e',
          green: '#00ff88',
        },
        dark: {
          900: '#020408',
          800: '#060d18',
          700: '#0a1628',
          600: '#0f2040',
          500: '#1a3a5c',
        },
      },
      fontFamily: {
        display: ['"Orbitron"', 'monospace'],
        body: ['"Rajdhani"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'pulse-neon': 'pulse-neon 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'scan': 'scan 3s linear infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'grid-flow': 'grid-flow 20s linear infinite',
      },
      keyframes: {
        'pulse-neon': {
          '0%, 100%': { opacity: 1, boxShadow: '0 0 20px #00d4ff, 0 0 40px #00d4ff44' },
          '50%': { opacity: 0.7, boxShadow: '0 0 10px #00d4ff, 0 0 20px #00d4ff22' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'scan': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        'glow': {
          'from': { textShadow: '0 0 10px #00d4ff, 0 0 20px #00d4ff, 0 0 40px #00d4ff' },
          'to': { textShadow: '0 0 20px #8b5cf6, 0 0 40px #8b5cf6, 0 0 80px #8b5cf6' },
        },
        'grid-flow': {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '0 100px' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'neon-blue': '0 0 20px #00d4ff44, 0 0 40px #00d4ff22, inset 0 0 20px #00d4ff11',
        'neon-purple': '0 0 20px #8b5cf644, 0 0 40px #8b5cf622',
        'neon-cyan': '0 0 20px #06ffd444, 0 0 40px #06ffd422',
        'glass': '0 8px 32px rgba(0,0,0,0.4)',
      },
    },
  },
  plugins: [],
};