const device = await adapter.requestDevice({
  requiredFeatures: adapter.features.has('texture-component-swizzle')
    ? ['texture-component-swizzle'] : [],
});

// Una textura de un canal vista como escala de grises opaca.
const gris = t.createView({ swizzle: 'rrr1' });
