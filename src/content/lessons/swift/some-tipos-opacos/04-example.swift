// Generico normal: quien LLAMA elige T
func vacia<T: Figura>() -> T { ... }        // imposible de implementar en general

// Tipo opaco: quien IMPLEMENTA elige el tipo
func figuraUnidad() -> some Figura { ... }  // natural y verificable
