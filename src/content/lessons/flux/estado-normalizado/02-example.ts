// Anidado: el autor duplicado dentro de cada post.
const anidado = {
  posts: [
    { id: 'p1', texto: 'hola', autor: { id: 'u1', nombre: 'Ada' } },
    { id: 'p2', texto: 'mundo', autor: { id: 'u1', nombre: 'Ada' } },
  ],
}

// Normalizado: cada entidad una vez, relaciones por id.
const normalizado = {
  posts: {
    ids: ['p1', 'p2'],
    entities: {
      p1: { id: 'p1', texto: 'hola', autorId: 'u1' },
      p2: { id: 'p2', texto: 'mundo', autorId: 'u1' },
    },
  },
  usuarios: {
    ids: ['u1'],
    entities: { u1: { id: 'u1', nombre: 'Ada' } }, // una sola verdad
  },
}
