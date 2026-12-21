// El subconjunto que ninguna f alcanza, para un A finito cualquiera.
const diagonal = <T>(a: T[], f: (x: T) => Set<T>) =>
  new Set(a.filter((x) => !f(x).has(x)))

const a = ['a', 'b', 'c']
const f = (x: string) => new Set(x === 'a' ? ['a', 'b'] : x === 'c' ? ['a', 'c'] : [])

diagonal(a, f) // Set { 'b' }, que no es f('a'), ni f('b'), ni f('c')
