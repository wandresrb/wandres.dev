const emparejar = (g: Bip) => {
  const pareja = new Map<string, string>() // de cada vertice de R a su pareja de L
  for (const u of g.keys()) aumentar(g, u, pareja, new Set())
  return pareja
}
