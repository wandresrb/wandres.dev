final class ContadorClase {
  var cuenta = 0
}

struct ContadorValor {
  var cuenta = 0
}

let a = ContadorClase()
let b = a
b.cuenta = 42
// a.cuenta también vale 42: a y b nombran el mismo objeto

var c = ContadorValor()
var d = c
d.cuenta = 42
// c.cuenta sigue valiendo 0: d es una copia independiente
