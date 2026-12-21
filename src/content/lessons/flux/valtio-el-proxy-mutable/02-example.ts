import { proxy, subscribe } from 'valtio'

export const tienda = proxy({
  usuario: { nombre: 'Ada', direccion: { ciudad: 'Londres' } },
  lineas: [] as Array<{ id: string; cantidad: number }>,
})

tienda.usuario.direccion.ciudad = 'Cambridge'
tienda.lineas.push({ id: 'a1', cantidad: 2 })
