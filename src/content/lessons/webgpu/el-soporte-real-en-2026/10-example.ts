export async function sondearSoporte() {
  const resultado: Record<string, unknown> = { api: 'gpu' in navigator };
  if (resultado.api) {
    const adapter = await navigator.gpu.requestAdapter();
    resultado.adaptador = adapter !== null;
    if (adapter) {
      resultado.reserva = adapter.info.isFallbackAdapter;
      resultado.vendor = adapter.info.vendor;
      resultado.arquitectura = adapter.info.architecture;
      resultado.core = adapter.features.has('core-features-and-limits');
    }
  }
  return resultado;
}
