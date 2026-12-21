var puntuaciones = [1, 2, 3]

func duplicar(_ v: inout [Int], usando otro: [Int]) { /* ... */ }

duplicar(&puntuaciones, usando: puntuaciones)
// acceso exclusivo y de lectura a la vez: error en compilacion si es local,
// captura en ejecucion si la variable es una propiedad
