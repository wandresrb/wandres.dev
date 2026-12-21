export default {
  plugins: [
    {
      name: 'preset-default',
      params: {
        overrides: {
          removeViewBox: false,
          cleanupNumericValues: { floatPrecision: 2 },
          convertPathData: {
            floatPrecision: 2,
            transformPrecision: 4,
          },
        },
      },
    },
  ],
};
