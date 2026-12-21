export function validarCitas(texto: string, nFuentes: number) {
  const citados = [...texto.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]));
  const inventadas = citados.filter((n) => n < 1 || n > nFuentes);
  const usadas = new Set(citados.filter((n) => !inventadas.includes(n)));
  return {
    limpio: texto.replace(/\[(\d+)\]/g, (m, n) => (inventadas.includes(Number(n)) ? "" : m)),
    inventadas,                 // regístralas: son una senal de deriva del modelo
    cobertura: usadas.size / nFuentes,
  };
}
