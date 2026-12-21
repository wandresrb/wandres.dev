const iguales = (a: Set<string>, b: Set<string>) =>
  a.size === b.size && [...a].every(x => b.has(x))
