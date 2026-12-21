/** Bytes que ocupa una BufferGeometry en la GPU */
export function bytesGeometria(geometria) {
  let total = 0;
  if (geometria.index) total += geometria.index.array.byteLength;
  for (const nombre of Object.keys(geometria.attributes)) {
    total += geometria.attributes[nombre].array.byteLength;
  }
  return total;
}
