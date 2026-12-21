const distintos = (fuentes: Iterable<string>[]) => {
  const vistos = new Set<string>()
  for (const fuente of fuentes) for (const id of fuente) vistos.add(id)
  return vistos.size
}
