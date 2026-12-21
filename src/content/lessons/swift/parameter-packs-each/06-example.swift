struct Caja<Valor> {
    let valor: Valor
}

func enCajas<each T>(_ valores: repeat each T) -> (repeat Caja<each T>) {
    (repeat Caja(valor: each valores))
}

let r = enCajas(1, "dos")   // tipo: (Caja<Int>, Caja<String>)
