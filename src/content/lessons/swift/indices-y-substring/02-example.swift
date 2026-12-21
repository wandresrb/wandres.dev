let texto = "Hola, mundo"

let inicio = texto.startIndex
let quinto = texto.index(inicio, offsetBy: 4)
print(texto[quinto])                  // "a"

// Antes del final, nunca el final: endIndex esta una posicion mas alla
let ultimo = texto.index(before: texto.endIndex)
print(texto[ultimo])                  // "o"

// Version segura cuando el desplazamiento puede pasarse
if let seguro = texto.index(inicio, offsetBy: 40, limitedBy: texto.endIndex) {
  print(texto[seguro])
} else {
  print("fuera de rango")
}
