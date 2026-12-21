// Compartir por referencia: el vínculo es visible en el código que lo crea
let carrito = Shared(value: Carrito())
let tienda = Tienda.State(carrito: carrito)
let checkout = Checkout.State(carrito: carrito)
