const vista = textura.createView({
  label: 'cara +X',
  format: 'rgba8unorm',    // por defecto, el de la textura
  dimension: '2d',         // por defecto, deducido (ver abajo)
  aspect: 'all',           // 'all' | 'depth-only' | 'stencil-only'
  baseMipLevel: 0,
  mipLevelCount: 1,        // por defecto, todos desde baseMipLevel
  baseArrayLayer: 0,
  arrayLayerCount: 1,      // por defecto, depende de dimension
  usage: 0,                // por defecto, todos los usos de la textura
});
