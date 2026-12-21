// PECADO MORTAL: una unica instancia para todo el proceso
export const store = crearStore({ usuario: null, carrito: [] })

export async function cargarUsuario(id: string) {
  store.set({ usuario: await buscarUsuario(id) }) // pisa al usuario anterior
}
