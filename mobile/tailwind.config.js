/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        ios: {
          primary: { DEFAULT: '#007AFF', dark: '#0A84FF' },
          accent: { DEFAULT: '#5856D6', dark: '#5E5CE6' },
          background: { DEFAULT: '#FFFFFF', dark: '#000000' },
          surface: { DEFAULT: '#F5F5F7', dark: '#1C1C1E' },
          surface2: { DEFAULT: '#E5E5EA', dark: '#2C2C2E' },
          text: {
            primary: { DEFAULT: '#000000', dark: '#FFFFFF' },
            secondary: { DEFAULT: '#6E6E73', dark: '#98989D' }
          },
          success: { DEFAULT: '#34C759', dark: '#32D74B' },
          warning: { DEFAULT: '#FF9500', dark: '#FF9F0A' },
          destructive: { DEFAULT: '#FF3B30', dark: '#FF453A' },
          separator: { DEFAULT: '#C6C6C8', dark: '#38383A' },
        }
      },
    },
  },
  plugins: [],
}
