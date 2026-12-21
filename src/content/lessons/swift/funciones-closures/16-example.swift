let numeros = [1, 2, 3, 4, 5]

// map: transforma cada elemento
let dobles = numeros.map { $0 * 2 }          // [2, 4, 6, 8, 10]

// filter: se queda con los que cumplen
let pares = numeros.filter { $0 % 2 == 0 }   // [2, 4]

// reduce: combina todo en un valor
let suma = numeros.reduce(0) { $0 + $1 }     // 15
