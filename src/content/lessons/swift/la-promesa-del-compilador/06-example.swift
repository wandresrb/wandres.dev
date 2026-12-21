Task { modelo.mutar() }                    // 1: creacion de una tarea nueva
await archivo.recibir(modelo)              // 2: llamada a otro dominio
let f: @Sendable () -> Void = { modelo.mutar() }  // 3: clausura enviable
