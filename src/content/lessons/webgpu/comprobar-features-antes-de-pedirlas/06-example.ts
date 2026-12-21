export interface Capacidades {
  perfilado: boolean;
  mediaPrecision: boolean;
  hdrFiltrable: boolean;
  compresion: 'bc' | 'astc' | 'etc2' | 'ninguna';
}

export function leerCapacidades(device: GPUDevice): Capacidades {
  const f = device.features;
  return {
    perfilado: f.has('timestamp-query'),
    mediaPrecision: f.has('shader-f16'),
    hdrFiltrable: f.has('float32-filterable'),
    compresion: f.has('texture-compression-bc') ? 'bc'
      : f.has('texture-compression-astc') ? 'astc'
      : f.has('texture-compression-etc2') ? 'etc2'
      : 'ninguna',
  };
}
