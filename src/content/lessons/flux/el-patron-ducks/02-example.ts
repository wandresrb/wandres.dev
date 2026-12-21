// features/carrito/carritoDuck.ts
const AGREGAR = 'carrito/agregar'
const VACIAR = 'carrito/vaciar'

export const agregar = (id: string) => ({ type: AGREGAR, payload: id })
export const vaciar = () => ({ type: VACIAR })

type Estado = { lineas: string[] }
const inicial: Estado = { lineas: [] }

export default function reducer(estado = inicial, accion: any): Estado {
  switch (accion.type) {
    case AGREGAR: return { lineas: [...estado.lineas, accion.payload] }
    case VACIAR: return inicial
    default: return estado
  }
}
