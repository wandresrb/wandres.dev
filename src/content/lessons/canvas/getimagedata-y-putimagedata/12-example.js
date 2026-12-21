// Vacio, transparente
const d1 = ctx.createImageData(256, 256);
// Con las mismas dimensiones que otro
const d2 = ctx.createImageData(otroImageData);
// Desde un array existente
const bytes = new Uint8ClampedArray(256 * 256 * 4);
const d3 = new ImageData(bytes, 256, 256);
// Solo dimensiones, con espacio de color
const d4 = new ImageData(256, 256, { colorSpace: 'display-p3' });
