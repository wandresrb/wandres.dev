// EAGER: transforma un millon de elementos y luego se queda con el primero
let a = enormes.map(caro).first { $0.esValido }

// LAZY: transforma solo hasta encontrar el primero que cumple
let b = enormes.lazy.map(caro).first { $0.esValido }
