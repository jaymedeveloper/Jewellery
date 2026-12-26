/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        tiffany: {
          DEFAULT: '#81D8D0',
          dark: '#1C958F',
          deep: '#0F6F6B',
          soft: '#EBF8F6',
          tint: '#F2FBFA',
        },
        luxury: {
          black: '#000000',
          charcoal: '#2A2A2A',
          body: '#444444',
          muted: '#666666',
          subtle: '#8A8A8A',
          border: '#E5E5E5',
          surface: '#F7F7F7',
          white: '#FFFFFF',
          danger: '#B81D3A',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Bodoni Moda"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Jost"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        luxury: '0.16em',
        wideLux: '0.22em',
      },
      borderRadius: {
        none: '0px',
      },
      boxShadow: {
        luxury: '0 20px 60px rgba(0, 0, 0, 0.08)',
        drawer: '-12px 0 40px rgba(0, 0, 0, 0.12)',
      },
    },
  },
  plugins: [],
};
