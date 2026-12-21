func imprimirArea(de figura: some Figura) { print(figura.area) }

// Es estrictamente equivalente a:
func imprimirArea<T: Figura>(de figura: T) { print(figura.area) }
