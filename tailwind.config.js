/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        iq: {
          bg:       '#07080F',
          surface:  '#0D0F1A',
          elevated: '#141628',
          card:     '#181B2E',
          border:   '#1E2338',
          primary:  '#6366F1',
          'primary-light': '#818CF8',
          accent:   '#06B6D4',
          'accent-light': '#67E8F9',
          success:  '#10F07A',
          warning:  '#FF9500',
          danger:   '#FF4757',
          text:     '#F0F2FF',
          muted:    '#8892AA',
          subtle:   '#4A5268',
        }
      },
      fontFamily: {
        sans: ['"Inter var"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      backgroundImage: {
        'gradient-iq':        'linear-gradient(135deg, #6366F1 0%, #06B6D4 100%)',
        'gradient-iq-subtle': 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(6,182,212,0.15) 100%)',
        'gradient-savings':   'linear-gradient(135deg, #10F07A 0%, #06B6D4 100%)',
        'gradient-danger':    'linear-gradient(135deg, #FF4757 0%, #FF9500 100%)',
      },
      animation: {
        'float':       'float 6s ease-in-out infinite',
        'pulse-slow':  'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer':     'shimmer 2s linear infinite',
        'slide-up':    'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'glow':        'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float:   { '0%, 100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-10px)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        slideUp: { '0%': { opacity: 0, transform: 'translateY(20px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        glow:    { '0%': { boxShadow: '0 0 20px rgba(99,102,241,0.3)' }, '100%': { boxShadow: '0 0 40px rgba(99,102,241,0.6), 0 0 80px rgba(6,182,212,0.3)' } },
      },
      boxShadow: {
        'iq':            '0 4px 24px rgba(99,102,241,0.25)',
        'iq-lg':         '0 8px 48px rgba(99,102,241,0.35)',
        'card':          '0 2px 16px rgba(0,0,0,0.4)',
        'glow-success':  '0 0 24px rgba(16,240,122,0.4)',
        'glow-danger':   '0 0 24px rgba(255,71,87,0.4)',
      },
      borderRadius: { 'iq': '16px', 'iq-lg': '24px' },
    }
  },
  plugins: []
};
