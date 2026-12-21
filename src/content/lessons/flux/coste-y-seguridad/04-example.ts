const PROHIBIDAS = ['token', 'password', 'iban', 'dni', 'email']

function clavesSensibles(nodo: unknown, ruta = ''): string[] {
  if (nodo === null || typeof nodo !== 'object') return []
  return Object.entries(nodo).flatMap(([k, v]) =>
    PROHIBIDAS.includes(k.toLowerCase())
      ? [ruta + '.' + k]
      : clavesSensibles(v, ruta + '.' + k),
  )
}

test('el estado no contiene campos prohibidos', () => {
  expect(clavesSensibles(store.getState())).toEqual([])
})
