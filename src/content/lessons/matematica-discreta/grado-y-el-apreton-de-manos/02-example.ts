const grados = [...ady.values()].map(s => s.size)
const suma = grados.reduce((a, b) => a + b, 0)

suma % 2 === 0                                     // el lema: si falla, hay media arista
const m = suma / 2                                 // el numero de aristas, sin contarlas
grados.filter(d => d % 2 === 1).length % 2 === 0   // el corolario de los impares
