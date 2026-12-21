async function medirAlmacenamiento() {
  if (!navigator.storage || !navigator.storage.estimate) return null;

  const { usage, quota } = await navigator.storage.estimate();
  if (!quota) return null; // sin cuota estimada no hay razon que calcular

  return {
    usadoMB: Math.round(usage / 1_048_576),
    totalMB: Math.round(quota / 1_048_576),
    razon: usage / quota, // entre 0 y 1: la magnitud realmente util
  };
}
