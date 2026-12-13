/** @type {import('tailwindcss').Config} */
// Bahasa visual ThriftLoop: malam arang + liquid glass + cahaya aurora,
// dengan aksen oranye brand dan label harga thrift yang dipertahankan.
// Skala "gray", "brand", dan "red" dipetakan ulang ke versi gelap supaya
// halaman admin/kasir/laporan ikut berubah tanpa mengubah logika.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#0A0B0F',
        panel: '#12151F',
        frost: '#F4F1EA',
        mist: '#B9C2D2',
        aurora: {
          teal: '#2DD4BF',
          emerald: '#34D399',
          blue: '#38BDF8',
          violet: '#A78BFA',
        },
        burnt: {
          DEFAULT: '#FF6B35',
          dark: '#E04E1A',
          light: '#FF9A66',
        },
        moss: {
          DEFAULT: '#1E9E63',
          dark: '#14784A',
          light: '#6EE7B7',
        },
        mustard: '#F5B81D',
        brand: {
          50: 'rgba(52, 211, 153, 0.08)', 100: 'rgba(52, 211, 153, 0.14)',
          200: 'rgba(52, 211, 153, 0.28)', 300: '#6EE7B7',
          400: '#34D399', 500: '#2BB673', 600: '#1E9E63', 700: '#4ADE80',
          800: '#A7F3D0', 900: '#D1FAE5',
        },
        gray: {
          50: 'rgba(255, 255, 255, 0.04)', 100: 'rgba(255, 255, 255, 0.08)',
          200: 'rgba(255, 255, 255, 0.14)', 300: 'rgba(255, 255, 255, 0.22)',
          400: '#A9B2C3', 500: '#B7BFCF', 600: '#C7CEDC', 700: '#D6DCE7',
          800: '#E2E7F0', 900: '#F2F4F8',
        },
        red: {
          100: 'rgba(248, 113, 113, 0.14)', 200: 'rgba(248, 113, 113, 0.35)',
          600: '#F87171', 700: '#DC2626', 900: '#FECACA',
        },
      },
      fontFamily: {
        sans: ['Archivo', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Archivo Black"', 'Archivo', 'system-ui', 'sans-serif'],
        grotesk: ['"Space Grotesk"', 'Archivo', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 24px 60px -18px rgba(0, 0, 0, 0.75), inset 0 1px 0 0 rgba(255, 255, 255, 0.14)',
        'glass-sm': '0 14px 36px -14px rgba(0, 0, 0, 0.7), inset 0 1px 0 0 rgba(255, 255, 255, 0.12)',
        'glow-orange': '0 18px 50px -12px rgba(255, 107, 53, 0.45), inset 0 1px 0 0 rgba(255, 255, 255, 0.18)',
        'glow-aurora': '0 18px 50px -12px rgba(45, 212, 191, 0.35), inset 0 1px 0 0 rgba(255, 255, 255, 0.16)',
      },
      letterSpacing: {
        label: '0.18em',
      },
    },
  },
  plugins: [],
}
