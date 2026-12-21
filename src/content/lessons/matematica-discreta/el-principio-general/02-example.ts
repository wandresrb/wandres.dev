const unos = (s: number) => s.toString(2).replace(/0/g, '').length

const cardinalUnion = (n: number, card: (mascara: number) => number) => {
  let total = 0
  for (let s = 1; s < 1 << n; s++) total += (unos(s) % 2 ? 1 : -1) * card(s)
  return total
}
