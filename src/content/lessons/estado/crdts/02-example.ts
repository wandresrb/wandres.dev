type GCounter = Record<string, number> // idReplica -> conteo local

function incrementar(c: GCounter, id: string): GCounter {
  return { ...c, [id]: (c[id] ?? 0) + 1 }
}

// merge = maximo elemento a elemento: conmutativo, asociativo, idempotente
function merge(a: GCounter, b: GCounter): GCounter {
  const r: GCounter = { ...a }
  for (const id in b) r[id] = Math.max(a[id] ?? 0, b[id] ?? 0)
  return r
}

const valor = (c: GCounter) => Object.values(c).reduce((s, n) => s + n, 0)
