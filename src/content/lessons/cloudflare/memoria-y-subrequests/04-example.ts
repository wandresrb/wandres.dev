// abanico de 100 llamadas, pero como maximo 6 a la vez
async function enLotes<T>(tareas: (() => Promise<T>)[], limite = 6) {
  const salida: T[] = [];
  for (let i = 0; i < tareas.length; i += limite) {
    const lote = tareas.slice(i, i + limite).map((t) => t());
    salida.push(...(await Promise.all(lote)));
  }
  return salida;
}
