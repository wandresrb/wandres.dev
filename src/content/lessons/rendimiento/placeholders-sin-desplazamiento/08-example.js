import sharp from 'sharp';

export async function lqip(ruta, ancho = 20) {
  const buf = await sharp(ruta)
    .resize({ width: ancho })
    .avif({ quality: 40, effort: 6 })
    .toBuffer();
  return `data:image/avif;base64,${buf.toString('base64')}`;
}
