/**
 * Inicia WebGPU con degradacion escalonada.
 * Devuelve { ok: true, adapter, device } o { ok: false, motivo, detalle }.
 */
export async function iniciarWebGPU({ features = [], limits = {} } = {}) {
  if (!('gpu' in navigator)) {
    return { ok: false, motivo: 'sin-api' };
  }

  let adapter;
  try {
    adapter = await navigator.gpu.requestAdapter({
      powerPreference: 'high-performance',
    });
  } catch (e) {
    return { ok: false, motivo: 'sin-adaptador', detalle: e };
  }
  if (!adapter) {
    return { ok: false, motivo: 'sin-adaptador' };
  }

  // Pedir solo las features que este adaptador tiene de verdad.
  const requiredFeatures = features.filter((f) => adapter.features.has(f));

  // Recortar cada limite pedido a lo que el adaptador soporta.
  const requiredLimits = {};
  for (const [nombre, valor] of Object.entries(limits)) {
    const disponible = adapter.limits[nombre];
    if (typeof disponible === 'number') {
      requiredLimits[nombre] = Math.min(valor, disponible);
    }
  }

  let device;
  try {
    device = await adapter.requestDevice({
      label: 'dispositivo principal',
      requiredFeatures,
      requiredLimits,
    });
  } catch (e) {
    return { ok: false, motivo: 'sin-dispositivo', detalle: e };
  }

  device.addEventListener('uncapturederror', (e) => {
    console.error('[webgpu]', e.error.message);
  });

  return { ok: true, adapter, device, features: requiredFeatures };
}
