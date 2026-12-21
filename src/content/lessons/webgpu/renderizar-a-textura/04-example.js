// Dibujar directamente en un nivel concreto de mipmap.
const vistaNivel2 = objetivo.createView({
  baseMipLevel: 2,
  mipLevelCount: 1,
});

// Dibujar en una cara concreta de un cubemap, o en una capa de un array.
const vistaCara = cubo.createView({
  dimension: '2d',
  baseArrayLayer: 3,
  arrayLayerCount: 1,
});
