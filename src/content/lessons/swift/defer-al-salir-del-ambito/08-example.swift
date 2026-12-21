for fila in filas {
    defer { contador += 1 }     // se ejecuta al final de CADA vuelta
    guard fila.esValida else { continue }
    procesar(fila)
}

do {
    let cerrojo = tomar(mutex)
    defer { soltar(cerrojo) }   // se suelta al cerrar este do, no al final del metodo
    seccionCritica()
}
// aqui el mutex ya esta libre
