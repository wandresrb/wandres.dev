switch respuesta {          // respuesta es Int?
case 0?:
    print("cero explícito")
case let n? where n < 0:
    print("negativo: \(n)")
case let n?:
    print("positivo: \(n)")
case nil:
    print("sin respuesta")
}
