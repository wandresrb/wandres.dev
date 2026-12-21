const caras = Array.from({ length: 6 }, (_, i) => textura.createView({
  dimension: '2d', baseArrayLayer: i, arrayLayerCount: 1, mipLevelCount: 1,
}));
