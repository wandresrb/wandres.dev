import sharp from 'sharp';

export async function colorDominante(ruta) {
  const { dominant } = await sharp(ruta).stats();
  const hex = (n) => n.toString(16).padStart(2, '0');
  return `#${hex(dominant.r)}${hex(dominant.g)}${hex(dominant.b)}`;
}
