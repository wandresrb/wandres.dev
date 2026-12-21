// una secuencia infinita solo es utilizable perezosamente
let cuadrados = (1...).lazy.map { $0 * $0 }
print(Array(cuadrados.prefix(5)))   // [1, 4, 9, 16, 25]
