final class Almacen { var datos = [1, 2, 3] }

var caja = Almacen()
weak var observador = caja
print(isKnownUniquelyReferenced(&caja))  // true: el weak no cuenta
print(observador?.datos ?? [])           // y sin embargo esta mirando
