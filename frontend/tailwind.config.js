/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // สีหลักของแบรนด์ — อ่านจาก CSS variables (ตั้งค่าที่ src/config/brand.js)
        // ใช้รูปแบบ rgb(var(...) / <alpha-value>) เพื่อให้ใช้ opacity ได้ เช่น bg-brand-600/50
        brand: {
          50: 'rgb(var(--brand-50) / <alpha-value>)',
          100: 'rgb(var(--brand-100) / <alpha-value>)',
          200: 'rgb(var(--brand-200) / <alpha-value>)',
          300: 'rgb(var(--brand-300) / <alpha-value>)',
          400: 'rgb(var(--brand-400) / <alpha-value>)',
          500: 'rgb(var(--brand-500) / <alpha-value>)',
          600: 'rgb(var(--brand-600) / <alpha-value>)',
          700: 'rgb(var(--brand-700) / <alpha-value>)',
          800: 'rgb(var(--brand-800) / <alpha-value>)',
          900: 'rgb(var(--brand-900) / <alpha-value>)',
        },
        ink: {
          // สีตัวอักษร/พื้นหลังเข้ม โทนอบอุ่น
          900: '#1c1917',
          800: '#292524',
          700: '#44403c',
          500: '#78716c',
          400: '#a8a29e',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans Thai"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Prompt', '"Noto Sans Thai"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.06), 0 8px 24px -12px rgba(0,0,0,0.12)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.08), 0 16px 40px -16px rgba(0,0,0,0.2)',
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.3s ease-out both',
      },
    },
  },
  plugins: [],
};
