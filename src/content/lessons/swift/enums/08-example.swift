switch r {
case .exito(let datos):
    print("OK: \(datos)")
case .error(let codigo, let mensaje):
    print("Error \(codigo): \(mensaje)")
case .cargando:
    print("Cargando…")
}
