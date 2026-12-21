export function alcanzables(t: Tabla, inicial: Estado): Set<Estado> {
  const vistos = new Set<Estado>([inicial])
  const cola: Estado[] = [inicial]
  while (cola.length > 0) {
    const actual = cola.shift() as Estado
    for (const destino of Object.values(t[actual]) as Estado[]) {
      if (!vistos.has(destino)) { vistos.add(destino); cola.push(destino) }
    }
  }
  return vistos                                  // compara con Object.keys de la tabla
}
