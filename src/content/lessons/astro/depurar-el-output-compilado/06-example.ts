const { code, map } = await transform(fuente, {
  filename: 'src/components/Tarjeta.astro',
  sourcemap: 'external', // 'inline' | 'external' | 'both' | false
});
// 'map' es un JSON con la correspondencia posicion-generada -> posicion-original
