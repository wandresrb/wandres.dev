let cuenta = Cuenta(titular: "Ada", saldo: 1_000)

print(cuenta.titular)                  // ok: let inmutable y Sendable
await cuenta.ingresar(250)             // el await es obligatorio
let restante = try await cuenta.retirar(100)
// cuenta.saldo                        // error: propiedad aislada al actor
