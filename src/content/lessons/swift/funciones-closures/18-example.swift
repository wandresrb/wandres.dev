let resultado = numeros
    .filter { $0 % 2 == 0 }   // solo pares
    .map { $0 * $0 }          // al cuadrado
    .reduce(0, +)             // sumados
