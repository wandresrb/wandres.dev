const cardinalUnion = (a: Set<string>, b: Set<string>) => {
  const [chico, grande] = a.size <= b.size ? [a, b] : [b, a]
  let comunes = 0
  for (const x of chico) if (grande.has(x)) comunes++
  return a.size + b.size - comunes
}
