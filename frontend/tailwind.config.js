/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      colors: {
        canvas: "#FAF9F6",
        surface: "#FFFFFF",
        beige: "#F3F0E9",
        beigeDeep: "#E5E1D8",
        sky: "#9BB8CD",
        skyDeep: "#89A7BC",
        leather: "#C29B70",
        ink: "#1A2024",
        ash: "#636B74",
        success: "#A3C9A8",
        warn: "#E9C46A",
        error: "#E76F51",
      },
      fontFamily: {
        display: ["'Cabinet Grotesk'", "sans-serif"],
        body: ["'Satoshi'", "sans-serif"],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
