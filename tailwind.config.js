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
          primary: { DEFAULT: '#EE5A6F', dark: '#FF6B7A' }, // Coral/salmon instead of blue
          accent: { DEFAULT: '#F4A261', dark: '#FFB380' }, // Warm amber
          background: { DEFAULT: '#FAFAF9', dark: '#0F1419' }, // Warm off-white / deep navy
          surface: { DEFAULT: '#FFFFFF', dark: '#1A1F26' },
          surface2: { DEFAULT: '#F5F3F0', dark: '#242B33' },
          text: { 
            primary: { DEFAULT: '#1A1A1A', dark: '#F0F0F0' }, 
            secondary: { DEFAULT: '#6B6B6B', dark: '#A0A0A0' } 
          },
          success: { DEFAULT: '#06D6A0', dark: '#2EEAB4' }, // Mint green
          warning: { DEFAULT: '#F4A261', dark: '#FFB380' },
          destructive: { DEFAULT: '#EE5A6F', dark: '#FF6B7A' },
          separator: { DEFAULT: '#E8E6E3', dark: '#2A3038' },
          grain: { DEFAULT: 'rgba(0, 0, 0, 0.03)', dark: 'rgba(255, 255, 255, 0.03)' },
        }
      },
      fontFamily: {
        sans: ['"Space Grotesk"', '"Inter"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        accent: ['"Outfit"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        'organic-sm': '12px',
        'organic': '16px',
        'organic-lg': '20px',
        'organic-xl': '24px',
      },
      boxShadow: {
        'organic': '8px 8px 24px rgba(238, 90, 111, 0.15), -4px -4px 16px rgba(244, 162, 97, 0.1)',
        'organic-lg': '12px 12px 32px rgba(238, 90, 111, 0.2), -6px -6px 24px rgba(244, 162, 97, 0.15)',
      }
    },
  },
  plugins: [],
};
