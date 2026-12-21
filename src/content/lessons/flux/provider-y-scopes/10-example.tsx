import { createStore, Provider } from 'jotai'

test('el total refleja el descuento aplicado', () => {
  const store = createStore()
  store.set(precioAtom, 100)
  store.set(descuentoAtom, 0.1)

  expect(store.get(totalAtom)).toBeCloseTo(108.9)   // sin montar nada de React
})
