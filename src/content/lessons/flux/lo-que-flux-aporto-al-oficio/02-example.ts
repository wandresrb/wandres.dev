// Dos formas de expresar el mismo cambio; solo una se puede guardar.
carrito.anadir(producto, 2)                                   // capacidad ejercida
const hecho = { type: 'carrito/anadido', payload: { id: producto.id, n: 2 } }

// Porque el hecho es un dato, estas cinco cosas salen gratis:
registro.push(hecho)                                          // 1. auditoria
localStorage.setItem('cola', JSON.stringify(registro))        // 2. persistencia
canal.postMessage(hecho)                                      // 3. otra pestana o el servidor
const anterior = registro.slice(0, -1).reduce(reducer, inicial) // 4. viaje en el tiempo
expect(reducer(estado, hecho)).toEqual(esperado)              // 5. prueba sin dobles
