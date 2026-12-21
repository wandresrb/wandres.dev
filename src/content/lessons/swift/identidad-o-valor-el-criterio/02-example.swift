struct Dinero: Equatable { var centimos: Int }
final class Cuenta { var saldo = Dinero(centimos: 2000) }

let a = Dinero(centimos: 2000)
let b = Dinero(centimos: 2000)
print(a == b)          // true: no hay nada más que preguntar

let c1 = Cuenta()
let c2 = Cuenta()
print(c1 === c2)       // false: mismo saldo, cuentas distintas
