struct CampoDeBusqueda: UIViewRepresentable {
    @Binding var texto: String
    var alEnviar: (String) -> Void

    func makeCoordinator() -> Coordinator { Coordinator(self) }

    func makeUIView(context: Context) -> UISearchBar {
        let barra = UISearchBar()
        barra.delegate = context.coordinator
        return barra
    }

    func updateUIView(_ barra: UISearchBar, context: Context) {
        context.coordinator.envoltorio = self
        if barra.text != texto { barra.text = texto }
    }

    final class Coordinator: NSObject, UISearchBarDelegate {
        var envoltorio: CampoDeBusqueda

        init(_ envoltorio: CampoDeBusqueda) { self.envoltorio = envoltorio }

        func searchBar(_ barra: UISearchBar, textDidChange nuevo: String) {
            envoltorio.texto = nuevo
        }

        func searchBarSearchButtonClicked(_ barra: UISearchBar) {
            envoltorio.alEnviar(barra.text ?? "")
        }
    }
}
