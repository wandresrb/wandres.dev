@Observable
final class Camara {
    let sesion = AVCaptureSession()
    private let salida = AVCapturePhotoOutput()
    private let cola = DispatchQueue(label: "camara.configuracion")

    func arrancar() async {
        guard await AVCaptureDevice.requestAccess(for: .video) else { return }

        cola.async { [sesion, salida] in
            sesion.beginConfiguration()
            sesion.sessionPreset = .photo

            if let dispositivo = AVCaptureDevice.default(.builtInWideAngleCamera,
                                                         for: .video, position: .back),
               let entrada = try? AVCaptureDeviceInput(device: dispositivo),
               sesion.canAddInput(entrada) {
                sesion.addInput(entrada)
            }
            if sesion.canAddOutput(salida) { sesion.addOutput(salida) }

            sesion.commitConfiguration()
            sesion.startRunning()   // bloqueante: jamas en el hilo principal
        }
    }
}
