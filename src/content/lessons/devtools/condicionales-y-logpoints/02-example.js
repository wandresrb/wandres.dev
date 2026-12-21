// En un bucle de mil pedidos, parar solo en el problematico
pedido.id === 4821

// Parar solo cuando el valor es invalido
!Number.isFinite(total)

// Parar solo a partir de cierta iteracion
i > 500

// Parar solo si el usuario tiene un rol concreto
usuario?.roles?.includes('admin')

// Parar solo si la pila viene de donde sospechas
new Error().stack.includes('procesarCola')
