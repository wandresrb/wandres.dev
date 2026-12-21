// svgo.config.js
export default {
  multipass: true,
  js2svg: { indent: 2, pretty: false },
  plugins: [
    {
      name: 'preset-default',
      params: {
        overrides: {
          removeViewBox: false,
          cleanupIds: false,
          removeTitle: false,
          removeDesc: false,
          convertShapeToPath: false,
          mergePaths: false,
        },
      },
    },
    { name: 'prefixIds', params: { delim: '-' } },
    { name: 'removeDimensions' },
    {
      name: 'removeAttrs',
      params: { attrs: '(data-name|class)' },
    },
  ],
};
