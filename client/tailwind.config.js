/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // ---- Brand palette -------------------------------------------------
        // Primary: used for primary actions, links, active nav.
        primary: {
          50: '#eef4ff',
          100: '#d9e6ff',
          200: '#bcd3ff',
          300: '#8eb6ff',
          400: '#598dff',
          500: '#3366ff', // base
          600: '#2048db',
          700: '#1937b0',
          800: '#1a3290',
          900: '#1b2f74',
        },
        // Accent: secondary highlights, charts, badges.
        accent: {
          50: '#effcf6',
          100: '#c6f7e2',
          200: '#8eedc7',
          300: '#5fe3b2',
          400: '#34d399',
          500: '#12b981', // base
          600: '#0e9f6e',
          700: '#0c7c5a',
          800: '#0a6249',
          900: '#08503c',
        },
        // Neutral: surfaces, borders, text.
        neutral: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
        },
        // Semantic
        success: '#16a34a',
        warning: '#d97706',
        danger: '#dc2626',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Avenir', 'Helvetica', 'Arial', 'sans-serif'],
      },
      borderRadius: {
        card: '0.75rem',
      },
    },
  },
  plugins: [],
};
