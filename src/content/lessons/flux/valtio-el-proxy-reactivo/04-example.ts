import { proxy } from 'valtio'

export const carrito = proxy({
  lineas: [] as Array<{ id: string; cantidad: number }>,
})

export const acciones = {
  agregar(id: string) {
    const linea = carrito.lineas.find((l) => l.id === id)
    if (linea) linea.cantidad += 1
    else carrito.lineas.push({ id, cantidad: 1 })
  },
  vaciar() {
    carrito.lineas.length = 0
  },
}
