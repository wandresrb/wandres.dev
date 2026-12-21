const razon = (a: number, b: number, k: number) => a / b ** k

razon(1, 2, 0)  // 1     busqueda binaria: todos los niveles pesan igual
razon(2, 2, 1)  // 1     mergesort: igual
razon(3, 2, 1)  // 1.5   Karatsuba: el trabajo crece hacia abajo
razon(2, 2, 2)  // 0.5   combinacion cara: el trabajo decrece hacia abajo
