func describir<T: Figura>(_ f: T) -> String { "area \(f.area)" }

let x: any Figura = Circulo(radio: 1)
print(describir(x))   // el compilador abre la caja y fija T al tipo real
