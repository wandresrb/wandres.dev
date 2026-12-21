// De promesa a await
let respuesta = try await cliente.enviar(peticion).get()

// De await a promesa, dentro de un manejador
let promesa = context.eventLoop.makePromise(of: Respuesta.self)
promesa.completeWithTask { try await servicio.resolver(peticion) }
