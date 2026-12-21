final class Coordinator: NSObject, UIGestureRecognizerDelegate {
    func gestureRecognizer(
        _ gesto: UIGestureRecognizer,
        shouldRecognizeSimultaneouslyWith otro: UIGestureRecognizer
    ) -> Bool {
        true    // deja pasar el gesto del contenedor declarativo
    }
}
