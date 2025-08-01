/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.tsx',
    './src/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        'sea-green-light': '#E0F7F4',  // vert d’eau clair
        'sea-green': '#26A69A',        // couleur principale
        'sea-green-dark': '#004D40',   // pour le texte
        'sea-green-accent': '#80CBC4',  // pour variantes (facultatif)
      },
    },
  },
};
