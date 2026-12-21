let entradas: [String?] = ["ana", nil, "juan"]
for case let nombre? in entradas {
    print(nombre)           // ana, juan: los nil ni entran al cuerpo
}

if case let .some(codigo) = respuesta, codigo > 200 {
    print("código alto")
}
