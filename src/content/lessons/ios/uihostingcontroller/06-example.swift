final class AnfitrionMedido<Contenido: View>: UIHostingController<Contenido> {
    override func viewDidAppear(_ animado: Bool) {
        super.viewDidAppear(animado)
        Analitica.registrarPantalla("resumen")   // semantica de pantalla, no de vista
    }
}
