import { useShallow } from 'zustand/react/shallow'

const { cupon, lineas } = useCarrito(
  useShallow((s) => ({ cupon: s.cupon, lineas: s.lineas })),
)

// tambien resuelve el clasico: derivar un array de claves
const skus = useCarrito(useShallow((s) => s.lineas.map((l) => l.sku)))
