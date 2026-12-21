// La proyeccion observable: lo unico que se compara paso a paso.
type Observable = { total: number; numLineas: number; ids: string[] }

const verModelo = (m: Modelo): Observable => ({
  total: totalModelo(m),
  numLineas: m.lineas.length,
  ids: m.lineas.map((l) => l.id).sort(),
})

const verReal = (r: Real): Observable => ({
  total: r.total(),
  numLineas: r.lineas.size,
  ids: [...r.lineas.keys()].sort(),
})
