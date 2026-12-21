// vite.config.js
export default {
  build: {
    // Objetivo del empaquetador y del minificador a la vez
    target: ['chrome111', 'edge111', 'firefox113', 'safari16.4'],
    minify: 'esbuild',
    cssTarget: ['chrome111', 'safari16.4'],
  },
};
