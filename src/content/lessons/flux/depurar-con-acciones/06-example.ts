import sesion from './sesiones/bug-1274.json'

test('la sesion 1274 ya no deja el carrito vacio', () => {
  const estado = sesion.acciones.reduce(
    (acc, accion) => raiz(acc, accion),
    sesion.estadoInicial,
  )
  expect(estado.carrito.items).toHaveLength(3)
})
