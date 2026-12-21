const ady = new Map<number, Set<number>>()
for (const [a, b] of pares) {
  if (!ady.has(a)) ady.set(a, new Set())
  ady.get(a)!.add(b)
}
