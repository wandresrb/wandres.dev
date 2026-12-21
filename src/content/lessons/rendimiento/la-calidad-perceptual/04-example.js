import sharp from 'sharp';

// La calidad viene de la busqueda previa, no de una constante global.
await sharp('hero.png')
  .resize({ width: 1600 })
  .avif({ quality: 58, effort: 8, chromaSubsampling: '4:4:4' })
  .toFile('hero-1600.avif');
