const inter = (a: Set<number>, b: Set<number>) =>
  new Set([...a].filter((x) => b.has(x)))

const resta = (a: Set<number>, b: Set<number>) =>
  new Set([...a].filter((x) => !b.has(x)))

const delta = (a: Set<number>, b: Set<number>) =>
  new Set([...resta(a, b), ...resta(b, a)])
