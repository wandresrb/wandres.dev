const carritoBajoTest = carrito.provide({
  actions: { registrar: () => {} },            // efecto silenciado
  guards: { superaMinimo: () => true },        // umbral neutralizado
})
