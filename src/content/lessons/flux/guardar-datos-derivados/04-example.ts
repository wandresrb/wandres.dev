// El estado guarda solo lo que no se puede deducir.
interface Carrito {
  articulos: { id: string; precio: number; cantidad: number }[]
}

const selectArticulos = (s: RootState) => s.carrito.articulos

const selectTotal = createSelector([selectArticulos], (articulos) =>
  articulos.reduce((acc, a) => acc + a.precio * a.cantidad, 0),
)

// Derivaciones compuestas: cada una depende de la anterior, no del estado.
const selectHayEnvioGratis = createSelector([selectTotal], (t) => t >= 50)
