for f in escena {
    guard let c = f as? Circulo else { continue }   // comprobacion en ejecucion
    print(c.radio)                                  // que el opaco nunca necesita
}
