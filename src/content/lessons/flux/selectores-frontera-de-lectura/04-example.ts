// Base: lee una rama del estado, devuelve una referencia estable.
const selectItems = (s: RootState) => s.carrito.items

// Derivado escalar: computa un numero. Barato y sin sorpresas.
const selectTotal = (s: RootState) =>
  s.carrito.items.reduce((acc, i) => acc + i.precio * i.cantidad, 0)

// Peligro: devuelve un ARRAY NUEVO en cada llamada -> nueva referencia,
// aunque el contenido sea identico. useSelector compara por === y creera
// que cambio, disparando renders inutiles una y otra vez.
const selectCaros = (s: RootState) =>
  s.carrito.items.filter((i) => i.precio > 100)
