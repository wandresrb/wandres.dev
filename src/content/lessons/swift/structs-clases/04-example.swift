struct PuntoV { var x: Int }
class  PuntoR { var x: Int; init(x: Int) { self.x = x } }

var a = PuntoV(x: 1)
var b = a          // COPIA
b.x = 99
print(a.x)         // 1  ← 'a' no cambió

var c = PuntoR(x: 1)
var d = c          // MISMA instancia
d.x = 99
print(c.x)         // 99 ← 'c' sí cambió, es la misma
