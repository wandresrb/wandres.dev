func etiqueta(
    _ nombre: String,
    _ atributos: [String: String] = [:],
    @HTML hijos: () -> [Nodo] = { [] }
) -> Nodo {
    .elemento(etiqueta: nombre, atributos: atributos, hijos: hijos())
}

func div(_ clase: String? = nil, @HTML hijos: () -> [Nodo]) -> Nodo {
    etiqueta("div", clase.map { ["class": $0] } ?? [:], hijos: hijos)
}

func p(@HTML hijos: () -> [Nodo]) -> Nodo { etiqueta("p", hijos: hijos) }
func li(@HTML hijos: () -> [Nodo]) -> Nodo { etiqueta("li", hijos: hijos) }
func ul(@HTML hijos: () -> [Nodo]) -> Nodo { etiqueta("ul", hijos: hijos) }
