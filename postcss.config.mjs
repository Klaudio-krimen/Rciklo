/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    // Este es el motor de Tailwind v4 para PostCSS
    '@tailwindcss/postcss': {},
    // Este asegura que se vea bien en todos los navegadores (Chrome, Safari, etc.)
    'autoprefixer': {},
  },
};

export default config;