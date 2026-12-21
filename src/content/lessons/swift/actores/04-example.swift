let contador = Contador()
await contador.incrementar()      // desde fuera, siempre con await
let n = await contador.total()
