/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#c21401",
        accent: "#fa2209",
        price: "#fa2f21",
      },
    },
  },
  plugins: [],
  corePlugins: {
    preflight: false,
  },
};
