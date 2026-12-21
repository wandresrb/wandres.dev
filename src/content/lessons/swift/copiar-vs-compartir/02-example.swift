struct Punto { var x: Int; var y: Int }
struct Segmento { var a: Punto; var b: Punto }

var s1 = Segmento(a: Punto(x: 0, y: 0), b: Punto(x: 3, y: 4))
var s2 = s1            // copia: se duplican los cuatro Int
s2.a.x = 99
print(s1.a.x)          // 0  ← s1 vive en su propio universo
