// 1. Resultado sin usar: todo el cuerpo puede desaparecer
for _ in 0..<n { _ = costoso(datos) }

// 2. Entrada constante: se evalua al compilar
for _ in 0..<n { usar(costoso([1, 2, 3])) }

// 3. Cuerpo invariante: se iza fuera del bucle y corre una vez
for i in 0..<n { total += costoso(datos) }
