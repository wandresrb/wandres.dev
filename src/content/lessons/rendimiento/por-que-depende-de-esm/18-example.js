// vite.config.js
export default {
resolve: {
    alias: { 'la-biblioteca': 'la-biblioteca/dist/index.mjs' },
    dedupe: ['la-biblioteca', 'react', 'react-dom'],
},
};
