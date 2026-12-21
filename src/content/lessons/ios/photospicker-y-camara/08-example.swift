struct VistaPrevia: UIViewRepresentable {
    let sesion: AVCaptureSession

    func makeUIView(context: Context) -> UIView {
        let vista = UIView()
        let capa = AVCaptureVideoPreviewLayer(session: sesion)
        capa.videoGravity = .resizeAspectFill
        vista.layer.addSublayer(capa)
        return vista
    }

    func updateUIView(_ vista: UIView, context: Context) {
        vista.layer.sublayers?.first?.frame = vista.bounds
    }
}
