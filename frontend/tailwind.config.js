/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gia: {
          blue: {
            primary: '#0066CC',
            dark: '#004B99',
            light: '#3399FF',
          },
          gray: {
            light: '#F5F5F5',
            medium: '#9E9E9E',
            dark: '#424242',
          },
          accent: {
            success: '#4CAF50',
            warning: '#FF9800',
            error: '#F44336',
          }
        }
      },
      borderRadius: {
        'gia': '8px',
      }
    },
  },
  plugins: [],
}
