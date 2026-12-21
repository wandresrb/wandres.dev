function limitesRecortados(adapter, deseados) {
  const out = {};
  for (const [nombre, valor] of Object.entries(deseados)) {
    const disponible = adapter.limits[nombre];
    if (typeof disponible !== 'number') continue;
    // Para los limites 'min*', mas bajo es mejor: hay que invertir.
    out[nombre] = nombre.startsWith('min')
      ? Math.max(valor, disponible)
      : Math.min(valor, disponible);
  }
  return out;
}

const device = await adapter.requestDevice({
  requiredLimits: limitesRecortados(adapter, {
    maxStorageBufferBindingSize: 1073741824,   // 1 GiB si lo hay
    maxComputeWorkgroupStorageSize: 32768,     // 32 KiB si lo hay
  }),
});

// Y despues, el codigo se adapta a lo que realmente se concedio.
const tamTile = device.limits.maxComputeWorkgroupStorageSize >= 32768 ? 32 : 16;
