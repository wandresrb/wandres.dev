// La verdad vive fuera del modelo: solo queda el rastro de la orden
func filaTocada(_ item: Item) {
  let detalle = DetalleVC(item: item)
  navigationController?.pushViewController(detalle, animated: true)
}

// La versión SwiftUI cambia la sintaxis, no la ontología
@State private var mostrarDetalle = false
@State private var itemSeleccionado: Item?
