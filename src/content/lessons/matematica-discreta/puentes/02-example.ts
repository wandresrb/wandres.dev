// arbol son los pares [padre, hijo]; disc y bajo vienen del DFS de la leccion 31.3.
const puentes = (arbol: [number, number][], disc: number[], bajo: number[]) =>
  arbol.filter(([u, w]) => bajo[w] > disc[u])
