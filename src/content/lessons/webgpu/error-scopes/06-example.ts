interface Resultado<T> {
  valor: T | null;
  error: GPUError | null;
}

async function conScope<T>(
  device: GPUDevice,
  filtro: GPUErrorFilter,
  fn: () => T,
): Promise<Resultado<T>> {
  device.pushErrorScope(filtro);

  let valor: T | null = null;
  let lanzado: unknown = null;
  try {
    valor = fn();
  } catch (e) {
    lanzado = e;
  }

  // Se emite pase lo que pase: la pila queda equilibrada siempre.
  const error = await device.popErrorScope();

  if (lanzado !== null) throw lanzado;
  return { valor, error };
}
