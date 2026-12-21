// Contencion: la vista sola no basta, hay que registrar la relacion
func incrustar(_ hijo: UIViewController) {
    addChild(hijo)
    view.addSubview(hijo.view)
    hijo.view.frame = view.bounds
    hijo.view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    hijo.didMove(toParent: self)
}
