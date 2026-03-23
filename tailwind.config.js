export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        premium: {
          bg: '#0f0f13',
          soft: '#151720'
        }
      },
      boxShadow: {
        glow: '0 20px 40px -24px rgba(124,58,237,0.8)'
      }
    }
  },
  plugins: []
};