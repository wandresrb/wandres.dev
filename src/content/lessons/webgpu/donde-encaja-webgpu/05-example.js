export async function detectarWebGPU() {
  if (!navigator.gpu) return { soportado: false, motivo: 'sin-api' };
  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) return { soportado: false, motivo: 'sin-adaptador' };
    const device = await adapter.requestDevice();
    return { soportado: true, adapter, device };
  } catch (err) {
    return { soportado: false, motivo: 'fallo', error: err };
  }
}
