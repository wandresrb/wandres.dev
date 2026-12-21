type Estado = { items: string[]; abierto: boolean }
type Evento =
  | { tipo: 'ANADIR'; item: string }
  | { tipo: 'VACIAR' }
  | { tipo: 'ALTERNAR' }

function reducer(estado: Estado, evento: Evento): Estado {
  switch (evento.tipo) {
    case 'ANADIR':
      return { ...estado, items: [...estado.items, evento.item] }
    case 'VACIAR':
      return { ...estado, items: [] }
    case 'ALTERNAR':
      return { ...estado, abierto: !estado.abierto }
  }
}

test('ANADIR agrega al final sin tocar el resto del estado', () => {
  const antes: Estado = { items: ['a'], abierto: true }
  expect(reducer(antes, { tipo: 'ANADIR', item: 'b' })).toEqual({
    items: ['a', 'b'],
    abierto: true,
  })
})
