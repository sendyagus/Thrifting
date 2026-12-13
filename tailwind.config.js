/** @type {import('tailwindcss').Config} */
// Bahasa visual ThriftLoop: kertas krem, tinta hitam, oranye terbakar,
// hijau lumut, mustard. Skala "brand" dan "gray" dipetakan ulang ke palet
// hangat supaya halaman admin/kasir/laporan ikut berubah tanpa mengubah logika.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F4EFE6',
        cream: '#FBF7EE',
        ink: '#16130E',
        soot: '#2A251C',
        burnt: {
          DEFAULT: '#D9481C',
          dark: '#B23A12',
          light: '#F0703C',
        },
        moss: {
          DEFAULT: '#4C6440',
          dark: '#3A4F31',
          light: '#7A9270',
        },
        mustard: '#E3A008',
        brand: {
          50: '#F3EFE2', 100: '#E6E4D2', 200: '#CBD2B4', 300: '#A9B98E',
          400: '#7A9270', 500: '#5C7A4E', 600: '#4C6440', 700: '#3A4F31',
          800: '#2E4028', 900: '#22301E',
        },
        gray: {
          50: '#EFE9DB', 100: '#E7DFCE', 200: '#D8CDB4', 300: '#BFB096',
          400: '#8A7D63', 500: '#6B5F49', 600: '#4E4433', 700: '#3A3226',
          800: '#2A251C', 900: '#16130E',
        },
      },
      fontFamily: {
        sans: ['Archivo', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Archivo Black"', 'Archivo', 'system-ui', 'sans-serif'],
        grotesk: ['"Space Grotesk"', 'Archivo', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        hard: '6px 6px 0 0 #16130E',
        'hard-sm': '4px 4px 0 0 #16130E',
        'hard-xs': '2px 2px 0 0 #16130E',
        'hard-burnt': '6px 6px 0 0 #D9481C',
        'hard-cream': '6px 6px 0 0 #F4EFE6',
      },
      letterSpacing: {
        label: '0.18em',
      },
    },
  },
  plugins: [],
}
