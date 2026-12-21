// forma ingenua: un array plano como fuente unica
type Estado = { items: Item[] }

// cambiar un campo copia el array entero: proporcional a N
const siguiente = {
  ...estado,
  items: estado.items.map(i => i.id === id ? { ...i, hecho: true } : i),
}
// ademas la referencia de items cambia, asi que TODO suscriptor a items se invalida
