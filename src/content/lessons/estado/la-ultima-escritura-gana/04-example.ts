// Tres formas de expresar el mismo cambio, con tres semanticas distintas.

// 1. Estado completo: afirma veinte valores cuando el usuario decidio uno.
await api.guardar(id, productoEntero)

// 2. Estado parcial: afirma solo lo decidido. El conflicto se estrecha
//    a los casos en que dos personas tocan literalmente el mismo campo.
await api.parchear(id, { precio: 1290 })

// 3. Operacion: no afirma un valor, describe un cambio. Si conmuta,
//    el orden deja de importar y el conflicto desaparece por completo.
await api.aplicar(id, { tipo: "incrementar", campo: "stock", delta: -1 })
