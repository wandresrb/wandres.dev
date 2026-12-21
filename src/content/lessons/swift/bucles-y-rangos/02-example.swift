let nombres = ["Ada", "Grace", "Alan"]

for nombre in nombres {
    print(nombre)
}

for (indice, nombre) in nombres.enumerated() {
    print("\(indice): \(nombre)")
}

for (clave, valor) in ["a": 1, "b": 2] {   // sin orden garantizado
    print("\(clave) vale \(valor)")
}
