local function ventana(opts) return opts.ancho * opts.alto end
print(ventana{ ancho = 80, alto = 24 })   -- sin parentesis: azucar de llamada
