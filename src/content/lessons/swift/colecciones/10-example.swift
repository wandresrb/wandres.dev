for fruta in frutas {
    print(fruta)
}

// diccionario: clave y valor
for (nombre, edad) in edades {
    print("\(nombre) tiene \(edad) años")
}

// con el índice, si lo necesitas
for (i, fruta) in frutas.enumerated() {
    print("\(i): \(fruta)")
}
