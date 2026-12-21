override func viewIsAppearing(_ animated: Bool) {
    super.viewIsAppearing(animated)
    // Aqui bounds ya es correcto y la transicion aun no ha terminado
    tabla.scrollToRow(at: filaInicial, at: .middle, animated: false)
}
