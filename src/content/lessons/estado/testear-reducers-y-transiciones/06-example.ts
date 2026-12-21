type Caso = { nombre: string; antes: Estado; evento: Evento; despues: Estado }

const casos: Caso[] = [
  {
    nombre: 'VACIAR sobre lista con elementos deja lista vacia',
    antes: { items: ['a', 'b'], abierto: false },
    evento: { tipo: 'VACIAR' },
    despues: { items: [], abierto: false },
  },
  {
    nombre: 'VACIAR sobre lista vacia es idempotente',
    antes: { items: [], abierto: false },
    evento: { tipo: 'VACIAR' },
    despues: { items: [], abierto: false },
  },
  {
    nombre: 'ALTERNAR invierte el flag y conserva los items',
    antes: { items: ['a'], abierto: false },
    evento: { tipo: 'ALTERNAR' },
    despues: { items: ['a'], abierto: true },
  },
]

test.each(casos)('$nombre', ({ antes, evento, despues }) => {
  expect(reducer(antes, evento)).toEqual(despues)
})
