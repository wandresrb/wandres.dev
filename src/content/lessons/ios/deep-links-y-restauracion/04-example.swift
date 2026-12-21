.onOpenURL { url in
    guard let nueva = pila(desde: url) else { return }
    path = nueva            // sustituir, no acumular
}
