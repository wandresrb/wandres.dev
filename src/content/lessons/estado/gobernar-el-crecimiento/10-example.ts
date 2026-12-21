// cuatro campos independientes: dieciseis combinaciones, doce sin sentido
type Carga = { cargando: boolean; error?: Error; datos?: Pedido; vacio: boolean }

// una union discriminada: cuatro posiciones y ninguna invalida
type Carga =
  | { fase: "inicial" }
  | { fase: "cargando" }
  | { fase: "listo"; datos: Pedido }
  | { fase: "fallo"; error: Error }
