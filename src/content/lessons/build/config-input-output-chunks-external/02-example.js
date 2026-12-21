// rollup.config.js — entradas nombradas por las claves del objeto
export default {
  input: {
    main: 'src/main.js',
    admin: 'src/admin/index.js',
  },
  output: {
    dir: 'dist',
    format: 'es',
    entryFileNames: '[name]-[hash].js',
    chunkFileNames: 'chunks/[name]-[hash].js',
    assetFileNames: 'assets/[name]-[hash][extname]',
  },
  external: ['react', 'react-dom'],
};
