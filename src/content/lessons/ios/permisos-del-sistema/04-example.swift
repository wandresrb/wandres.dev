import PhotosUI

// Sin NSPhotoLibraryUsageDescription y sin dialogo del sistema:
// el usuario elige fuera de proceso y solo tu recibes lo elegido.
struct Selector: View {
    @State private var item: PhotosPickerItem?
    var body: some View {
        PhotosPicker("Elegir foto", selection: $item, matching: .images)
    }
}
