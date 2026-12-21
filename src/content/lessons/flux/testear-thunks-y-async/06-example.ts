it('no vuelve a pedir si ya hay datos cargados', async () => {
  const store = setupStore()
  await store.dispatch(cargarUsuarios())
  const resultado = await store.dispatch(cargarUsuarios())
  expect(resultado.meta.condition).toBe(true) // fue abortado por condition
  expect(store.getState().usuarios.peticiones).toBe(1)
})

it('descarta el resultado de una peticion cancelada', async () => {
  const store = setupStore()
  const promesa = store.dispatch(cargarUsuarios())
  promesa.abort()
  await promesa
  expect(store.getState().usuarios.estado).not.toBe('exito')
})
