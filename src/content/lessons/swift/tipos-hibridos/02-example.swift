final class Buffer { var datos: [Int] = [] }

struct Documento {
    var titulo: String
    var buffer: Buffer          // una referencia dentro de un valor
}

var a = Documento(titulo: "Informe", buffer: Buffer())
var b = a
b.titulo = "Borrador"
b.buffer.datos.append(1)

print(a.titulo)                 // "Informe"  ← el String sí se copió
print(a.buffer.datos)           // [1]        ← el Buffer no
