// Un unico destino posible, como en un enum de Swift
type Destino =
  | { tag: 'ninguno' }
  | { tag: 'detalle'; id: string }
  | { tag: 'editor'; borrador: Borrador }
  | { tag: 'confirmarBorrado'; id: string }

type AppState = { filas: Fila[]; destino: Destino }

// La URL es una proyeccion del estado, no una fuente paralela de verdad
const aURL = (d: Destino) => d.tag === 'detalle' ? `/items/${d.id}` : '/'
