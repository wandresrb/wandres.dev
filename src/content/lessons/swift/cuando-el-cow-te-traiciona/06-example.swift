var registro: [String] = []
var cierres: [() -> Void] = []

cierres.append { print(registro.count) }   // captura registro por referencia al box

for i in 0..<1_000 {
    registro.append("linea \(i)")           // cada append comprueba unicidad
}
