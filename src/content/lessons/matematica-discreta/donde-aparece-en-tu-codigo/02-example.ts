// Esto es un orden topológico, aunque el nombre no aparezca por ningún lado.
function resolver(tareas: Map<string, string[]>): string[] {
  const hecho = new Set<string>()
  const enCurso = new Set<string>()
  const salida: string[] = []

  const visitar = (t: string) => {
    if (hecho.has(t)) return
    if (enCurso.has(t)) throw new Error(`ciclo en ${t}`) // el grafo no era un DAG
    enCurso.add(t)
    for (const dep of tareas.get(t) ?? []) visitar(dep)
    enCurso.delete(t)
    hecho.add(t)
    salida.push(t)
  }

  for (const t of tareas.keys()) visitar(t)
  return salida
}
