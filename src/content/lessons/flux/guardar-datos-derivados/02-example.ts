// Estado con un campo derivado: total debe cumplir un invariante.
interface Carrito {
  articulos: { id: string; precio: number; cantidad: number }[]
  total: number // invariante: igual a la suma de precio por cantidad
}

// Cada reducer que toca articulos debe restablecer el invariante.
reducers: {
  articuloAgregado(e, a) {
    e.articulos.push(a.payload)
    e.total = recalcular(e.articulos)
  },
  articuloQuitado(e, a) {
    e.articulos = e.articulos.filter((x) => x.id !== a.payload)
    e.total = recalcular(e.articulos)
  },
  cantidadCambiada(e, a) {
    const x = e.articulos.find((i) => i.id === a.payload.id)
    if (x) x.cantidad = a.payload.cantidad
    // olvido: total queda desincronizado y nada falla
  },
}
