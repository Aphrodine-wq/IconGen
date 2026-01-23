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
          primary: { DEFAULT: '#007AFF', dark: '#0A84FF' }, // Clean iOS system blue
          accent: { DEFAULT: '#5856D6', dark: '#5E5CE6' }, // iOS purple
          background: { DEFAULT: '#FFFFFF', dark: '#000000' }, // Pure white / black
          surface: { DEFAULT: '#F5F5F7', dark: '#1C1C1E' }, // Light gray / dark gray
          surface2: { DEFAULT: '#E5E5EA', dark: '#2C2C2E' }, // Medium gray
          text: {
            primary: { DEFAULT: '#000000', dark: '#FFFFFF' },
            secondary: { DEFAULT: '#6E6E73', dark: '#98989D' }
          },
          success: { DEFAULT: '#34C759', dark: '#32D74B' }, // iOS green
          warning: { DEFAULT: '#FF9500', dark: '#FF9F0A' }, // iOS orange
          destructive: { DEFAULT: '#FF3B30', dark: '#FF453A' }, // iOS red
          separator: { DEFAULT: '#C6C6C8', dark: '#38383A' },
        }
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"Inter"', 'system-ui', 'sans-serif'],
        body: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"SF Mono"', '"Menlo"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        'ios-sm': '8px',
        'ios': '10px',
        'ios-lg': '12px',
        'ios-xl': '16px',
      },
      boxShadow: {
        'ios': '0 1px 3px rgba(0, 0, 0, 0.1)',
        'ios-md': '0 2px 8px rgba(0, 0, 0, 0.12)',
        'ios-lg': '0 4px 16px rgba(0, 0, 0, 0.14)',
      }
    },
  },
  plugins: [],
};
