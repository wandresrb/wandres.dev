const iguales = (a: Set<string>, b: Set<string>) =>
  a.size === b.size && [...a].every(x => b.has(x))

const llegadas = [new Set(['a']), new Set(['b']), new Set(['a', 'c'])]
const uno = llegadas.reduce(union, new Set<string>())
const otro = [...llegadas].reverse().concat(llegadas).reduce(union, new Set<string>())
iguales(uno, otro) // true: otro orden, y encima repetidos
