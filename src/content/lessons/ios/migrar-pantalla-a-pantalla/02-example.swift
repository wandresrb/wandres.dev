protocol Enrutador {
    func abrirDetalle(id: String)
    func cerrar()
}

struct ListaView: View {
    let enrutador: Enrutador
    var body: some View {
        List(elementos) { elemento in
            Button(elemento.titulo) { enrutador.abrirDetalle(id: elemento.id) }
        }
    }
}

final class EnrutadorUIKit: Enrutador {
    weak var navegacion: UINavigationController?
    func abrirDetalle(id: String) {
        navegacion?.pushViewController(DetalleFactory.crear(id: id), animated: true)
    }
    func cerrar() { navegacion?.popViewController(animated: true) }
}
