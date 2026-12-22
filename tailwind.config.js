/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        gujappa: {
          orange: '#F47700',
          'orange-hover': '#DA6800',
          'orange-soft': '#FFF4E8',
          navy: '#092B59',
          'navy-deep': '#061D3D',
          'navy-soft': '#EEF3F9',
          white: '#FFFFFF',
          silver: '#F2F4F7',
          border: '#E4E7EC',
          charcoal: '#171C25',
          text: '#252B36',
          muted: '#667085',
        },
      },
      fontFamily: {
        heading: ['Sora', 'Montserrat', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(9, 43, 89, 0.12)',
        'card-hover': '0 22px 44px -16px rgba(9, 43, 89, 0.20)',
        nav: '0 8px 28px -10px rgba(9, 43, 89, 0.10)',
        cta: '0 10px 24px -6px rgba(244, 119, 0, 0.42)',
      },
      maxWidth: {
        container: '1280px',
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
