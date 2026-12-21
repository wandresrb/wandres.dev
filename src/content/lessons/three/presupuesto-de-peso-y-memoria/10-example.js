/** Suma la ocupacion en GPU de todo lo que hay en una escena */
export function auditarMemoria(scene) {
  const texturas = new Set();
  const geometrias = new Set();

  scene.traverse((o) => {
    if (o.geometry) geometrias.add(o.geometry);
    const mats = o.material
      ? (Array.isArray(o.material) ? o.material : [o.material])
      : [];
    for (const m of mats) {
      for (const clave of Object.keys(m)) {
        const v = m[clave];
        if (v && v.isTexture && v.image) texturas.add(v);
      }
    }
  });

  let bytesTex = 0;
  for (const t of texturas) {
    const w = t.image.width ?? t.image.videoWidth ?? 0;
    const h = t.image.height ?? t.image.videoHeight ?? 0;
    // Aproximado: no distingue formatos comprimidos
    bytesTex += bytesEnGPU(w, h, 4, t.generateMipmaps);
  }

  let bytesGeo = 0;
  for (const g of geometrias) bytesGeo += bytesGeometria(g);

  return {
    texturas: texturas.size,
    geometrias: geometrias.size,
    mbTexturas: +(bytesTex / 1048576).toFixed(1),
    mbGeometria: +(bytesGeo / 1048576).toFixed(1),
  };
}
