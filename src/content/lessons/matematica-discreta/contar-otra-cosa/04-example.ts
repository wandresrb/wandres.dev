const simbolo = { manana: 'M', tarde: 'T', noche: 'N' } as const

const codificar = (a: Turno[]) => a.map(t => simbolo[t]).join('')
const descodificar = (p: string) =>
  [...p].map(c => (c === 'M' ? 'manana' : c === 'T' ? 'tarde' : 'noche'))
