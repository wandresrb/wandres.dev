// Test de fuga: la unica forma de que no vuelva a colarse en una revision.
test('el componente se da de baja al desmontarse', () => {
  const antes = store.numeroDeSuscriptores()
  const vista = render(<Panel />)
  expect(store.numeroDeSuscriptores()).toBe(antes + 1)
  vista.unmount()
  expect(store.numeroDeSuscriptores()).toBe(antes) // falla si el efecto fuga
})
