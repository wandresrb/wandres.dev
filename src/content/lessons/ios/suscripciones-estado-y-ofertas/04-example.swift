func esElegibleParaPrueba(_ producto: Product) async -> Bool {
    guard let suscripcion = producto.subscription else { return false }
    return await suscripcion.isEligibleForIntroOffer
}
