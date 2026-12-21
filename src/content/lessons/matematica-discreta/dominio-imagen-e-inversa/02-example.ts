const autores = ['a1', 'a2', 'a3', 'a4']
const pares: [string, string][] = [['a1','l1'], ['a1','l2'], ['a2','l3'], ['a4','l3']]
const dom = new Set(pares.map(([a]) => a))
const im  = new Set(pares.map(([, b]) => b))
const huerfanos = autores.filter((a) => !dom.has(a))   // ['a3']
