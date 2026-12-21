// Sin orden total, la expulsion y lo expulsado pueden ser concurrentes
const grafo = [
  { id: 'e1', padres: ['e0'], autor: 'ana',   op: 'quitar a bruno' },
  { id: 'b1', padres: ['e0'], autor: 'bruno', op: 'editar seccion tres' }
];
// b1 no desciende de e1: bruno no habia visto su expulsion al escribir.
// Aceptar b1 y descartar b1 son ambas politicas defendibles, y hay que elegir una por escrito.
