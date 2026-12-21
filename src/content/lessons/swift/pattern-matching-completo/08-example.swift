switch resultado {
case .exito(let datos) where datos.isEmpty:
    mostrarVacio()
case .exito(let datos):
    mostrar(datos)
case .fallo(let e) where e.esRecuperable:
    reintentar()
case .fallo(let e):
    abortar(e)
}
