let linea = "nombre=valor"

let clave = linea.prefix(while: { $0 != "=" })    // Substring
let resto = linea.drop(while: { $0 != "=" })      // Substring
let valor = resto.dropFirst()                     // Substring

print(type(of: clave))          // Substring
print(clave.startIndex == linea.startIndex)   // true

// Los indices se comparten con el padre y entre rebanadas
let campos = "a,b,c".split(separator: ",")      // [Substring]

// Convertir es lo que copia
let claveFinal = String(clave)
