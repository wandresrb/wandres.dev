// Instrumentacion minima que aparece en el perfil
performance.mark('carrito:abrir');
// ... trabajo real ...
performance.mark('carrito:pintado');
performance.measure('Abrir carrito', 'carrito:abrir', 'carrito:pintado');
