final class Caja { var n = 0 }

var caja = Caja()
print(isKnownUniquelyReferenced(&caja))  // true

let otra = caja
print(isKnownUniquelyReferenced(&caja))  // false
