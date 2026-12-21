const pares = regiones.flatMap(r => planes.map(p => [r, p] as const))
// pares.length === regiones.length * planes.length
