const MINIMOS = {
  maxStorageBufferBindingSize: 64 * 1024 * 1024,
  maxComputeInvocationsPerWorkgroup: 256,
  maxTextureDimension2D: 4096,
} as const;

function comprobarMinimos(device: GPUDevice): string[] {
  const fallos: string[] = [];
  for (const [clave, minimo] of Object.entries(MINIMOS)) {
    const real = (device.limits as unknown as Record<string, number>)[clave];
    if (typeof real !== 'number' || real < minimo) {
      fallos.push(`${clave}: necesito ${minimo}, tengo ${real}`);
    }
  }
  return fallos;
}
