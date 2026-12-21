enum PantallaFactory {
    static func detalle(id: String, modelo: AppModel) -> UIViewController {
        guard Flags.detalleEnSwiftUI else { return DetalleViewController(id: id) }
        let vista = DetalleView(id: id).environment(modelo)
        return UIHostingController(rootView: vista)
    }
}
