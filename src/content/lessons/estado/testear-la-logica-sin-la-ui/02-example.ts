// Enredado: la regla vive dentro del componente y solo se alcanza por la UI
// El test necesita montar, hacer clic, esperar y leer el DOM.
await user.click(screen.getByRole('button', { name: /aplicar/i }))
expect(await screen.findByText(/carrito vacio/i)).toBeVisible()

// Separado: la regla vive en una funcion pura sobre datos
const carrito = { lineas: [], descuento: null }
expect(aplicarDescuento(carrito, 'VERANO')).toEqual({
  ok: false,
  motivo: 'CARRITO_VACIO',
})
