var numeros = [1, 2, 3]

func ajustar(_ v: inout [Int], con f: () -> Int) { v[0] = f() }

// ajustar(&numeros) { numeros.count }
// Fallo en ejecución: acceso de lectura solapado con el acceso de escritura inout
