switch p {
case .get(let ruta):
    print("GET \(ruta)")
case .post(let ruta, let cuerpo):          // enlace posicional
    print("POST \(ruta) con \(cuerpo.count) bytes")
case let .borrar(id):                       // el let cubre todo el payload
    print("DELETE \(id)")
case .ninguna:
    break
}
