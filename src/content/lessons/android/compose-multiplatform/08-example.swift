// iosApp: la pantalla compartida es un controlador mas dentro de la navegacion nativa
struct PantallaCompartida: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> UIViewController {
        MainViewControllerKt.MainViewController()
    }
    func updateUIViewController(_ vc: UIViewController, context: Context) { }
}
