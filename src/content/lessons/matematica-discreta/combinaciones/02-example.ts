const D = [...Array(6).keys()]
const variaciones = D.flatMap(a => D.flatMap(b => D.map(c => [a, b, c])))
  .filter(t => new Set(t).size === 3)

const grupos = new Map<string, number>()
for (const t of variaciones) {
  const clave = [...t].sort((x, y) => x - y).join()
  grupos.set(clave, (grupos.get(clave) ?? 0) + 1)
}

variaciones.length          // 120
grupos.size                 // 20, que es el número de combinaciones
new Set(grupos.values())    // Set { 6 }, todos los grupos miden 3!
