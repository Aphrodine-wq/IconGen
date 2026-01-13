/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        ios: {
          primary: { DEFAULT: '#007AFF', dark: '#0A84FF' },
          background: { DEFAULT: '#F2F2F7', dark: '#000000' }, // Dark mode background often closer to black for OLED
          surface: { DEFAULT: '#FFFFFF', dark: '#1C1C1E' },
          surface2: { DEFAULT: '#F2F2F7', dark: '#2C2C2E' },
          text: { 
            primary: { DEFAULT: '#000000', dark: '#FFFFFF' }, 
            secondary: { DEFAULT: '#8E8E93', dark: '#98989D' } 
          },
          success: { DEFAULT: '#34C759', dark: '#30D158' },
          warning: { DEFAULT: '#FF9500', dark: '#FF9F0A' },
          destructive: { DEFAULT: '#FF3B30', dark: '#FF453A' },
          separator: { DEFAULT: '#C6C6C8', dark: '#38383A' },
        }
      },
      fontFamily: {
        sans: ['"SF Pro Display"', '"SF Pro Text"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"SF Mono"', 'ui-monospace', 'monospace'],
      }
    },
  },
  plugins: [],
};
