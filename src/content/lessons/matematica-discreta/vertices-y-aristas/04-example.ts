const clave = (u: string, v: string) => (u < v ? `${u}|${v}` : `${v}|${u}`)
const V = new Set(['a', 'b', 'c', 'd', 'e'])
const E = new Set([clave('a','b'), clave('a','c'), clave('b','c'),
                   clave('b','d'), clave('c','d'), clave('d','e')])
E.has(clave('b', 'a'))   // true: es la misma arista
