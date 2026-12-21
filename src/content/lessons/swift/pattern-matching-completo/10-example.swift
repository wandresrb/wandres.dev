// Una sola rama de interes
if case .cierre(let codigo?) = evento, codigo != 0 {
    registrar("cierre anomalo \(codigo)")
}

// Salida temprana con enlace que sobrevive al guard
guard case .toque(let x, let y) = evento else { return }
usar(x, y)

// Filtrar y enlazar en el propio bucle
let opcionales: [Int?] = [1, nil, 3, nil, 5]
for case let n? in opcionales {
    print(n)              // 1, 3, 5: los nil ni entran al cuerpo
}

for case .toque(let x, _) in eventos where x > 100 {
    print("toque lejano en \(x)")
}
