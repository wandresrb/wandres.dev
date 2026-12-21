// Un solo punto donde la frontera se configura entera
extension UIHostingController {
    static func frontera<C: View>(_ contenido: C, modelo: AppModel) -> UIHostingController<some View> {
        let vista = contenido
            .environment(modelo)
            .tint(Tema.acento)
        return UIHostingController(rootView: vista)
    }
}
