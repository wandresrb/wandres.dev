// Cuadratico: count recorre la cadena en cada vuelta
for i in 0..<texto.count {
  usar(texto[texto.index(texto.startIndex, offsetBy: i)])
}

// Lineal: el iterador ya mantiene la posicion
for caracter in texto {
  usar(caracter)
}

// Cuadratico disfrazado: preguntar por vacio contando
if texto.count == 0 { ... }

// Constante
if texto.isEmpty { ... }
