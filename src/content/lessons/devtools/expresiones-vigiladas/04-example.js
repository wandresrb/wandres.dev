// En vez de esto, que falla fuera de la funcion donde existe pedido
pedido.total

// Esto, que muestra undefined en vez de un error
typeof pedido !== 'undefined' ? pedido.total : '-'
