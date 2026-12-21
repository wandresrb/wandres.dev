import PhotosUI

struct SelectorDeFoto: View {
    @State private var seleccion: PhotosPickerItem?
    @State private var imagen: Image?
    @Environment(\.displayScale) private var escala

    var body: some View {
        PhotosPicker(selection: $seleccion, matching: .images) {
            Label("Elegir foto", systemImage: "photo.on.rectangle")
        }
        .onChange(of: seleccion) { _, nuevo in
            Task {
                guard let datos = try? await nuevo?.loadTransferable(type: Data.self),
                      let reducida = reducir(datos: datos, lado: 300, escala: escala)
                else { return }
                imagen = Image(uiImage: reducida)
            }
        }
    }
}
