// mismo motor, dos arquitecturas distintas por encima
const carrito = signal<Item[]>([])
carrito.set([...carrito(), item])          // libre: cualquiera escribe

const carrito2 = crearStore(reducer, [])   // gobernado: solo hechos con nombre
carrito2.enviar({ tipo: 'anadir', item })  // el motor de abajo es el mismo
