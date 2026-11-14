/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#033D21', // deep green
          hover: '#07532D',
          darkest: '#022413',
          pale: '#E8F4EC',
        },
        gold: {
          DEFAULT: '#E0A950', // accent
          light: '#F2C777',
          dark: '#9C6B1B',
          pale: '#F5EDE0',
          darkest: '#5E3D0A',
        },
        surface: {
          bg: '#F9FBF9',
          card: '#FFFFFF',
          band: '#F0F4F1',
        },
        text: {
          main: '#0B1D14',
          muted: '#5C7065',
          light: '#718078',
        },
        border: {
          light: '#E5EBE7',
          input: '#D8E1DA',
        },
        whatsapp: {
          DEFAULT: '#169C51',
          hover: '#128343',
        }
      },
      fontFamily: {
        sans: ['"DM Sans Variable"', '"DM Sans"', 'sans-serif'],
        heading: ['"Outfit Variable"', 'Outfit', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      borderRadius: {
        'card': '16px',
        'panel': '28px',
        'panel-lg': '32px',
      },
      maxWidth: {
        'site': '1280px',
      }
    },
  },
  plugins: [],
}
