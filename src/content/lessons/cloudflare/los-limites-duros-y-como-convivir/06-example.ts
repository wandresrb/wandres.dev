// Ni cien llamadas a la vez ni cien en fila: oleadas del tamano del techo.
async function enLotes<T, R>(items: T[], tam: number, fn: (t: T) => Promise<R>) {
  const salida: R[] = [];
  for (let i = 0; i < items.length; i += tam) {
    salida.push(...(await Promise.all(items.slice(i, i + tam).map(fn))));
  }
  return salida;
}
