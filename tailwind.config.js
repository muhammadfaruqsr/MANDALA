/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: "#173D66",
        blue: "#6489AD",
        warmwhite: "#F4F3EF",
        gold: "#E6C477",
        sage: "#4F8B72",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      boxShadow: {
        soft: "0 2px 12px rgba(23, 61, 102, 0.08)",
      },
    },
  },
  plugins: [],
};
