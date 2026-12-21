// Cada clave mantiene viva la linea completa de la que salio
var indice: [Substring: Int] = [:]

for (n, linea) in documento.split(separator: "\n").enumerated() {
  let clave = linea.prefix(while: { $0 != ":" })
  indice[clave] = n            // el documento entero queda retenido
}

// Copiar en la frontera del contenedor lo resuelve
var indiceSeguro: [String: Int] = [:]
for (n, linea) in documento.split(separator: "\n").enumerated() {
  indiceSeguro[String(linea.prefix(while: { $0 != ":" }))] = n
}
