// rollup.config.js
export default {
  input: 'src/index.js',
  external: ['react'],
  output: [
    { file: 'dist/index.mjs', format: 'es' },
    { file: 'dist/index.cjs', format: 'cjs' },
    {
      file: 'dist/index.umd.js',
      format: 'umd',
      name: 'MiLib',
      globals: { react: 'React' },
    },
  ],
};
