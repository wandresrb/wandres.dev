final class Almacen { var datos = [Int]() }

var a = Almacen()
let temporal = a                          // referencia extra viva
print(isKnownUniquelyReferenced(&a))      // false: correcto y caro
