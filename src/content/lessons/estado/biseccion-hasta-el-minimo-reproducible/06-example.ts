// El caso minimo se convierte en el test que impide la reaparicion.
test('anadir una linea notifica a los suscriptores del total', () => {
  const store = crearStore({ lineas: [] })
  const vistos: number[] = []
  store.subscribe((s) => vistos.push(s.lineas.length))
  store.anadir({ id: 1, precio: 10 })
  expect(vistos).toEqual([1]) // fallaba con mutacion en sitio: quedaba vacio
})
