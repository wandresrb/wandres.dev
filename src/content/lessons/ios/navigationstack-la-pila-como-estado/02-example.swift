// iOS 15: la navegacion como efecto secundario de un booleano
NavigationView {
    NavigationLink(destination: Detalle(), isActive: $mostrandoDetalle) {
        Text("Ir al detalle")
    }
}
// tres niveles de profundidad = tres booleanos sueltos
// volver a la raiz = ponerlos todos a false en el orden correcto
