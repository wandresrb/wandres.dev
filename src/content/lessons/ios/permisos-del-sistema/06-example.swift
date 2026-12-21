import AVFoundation

func prepararCamara() async -> Bool {
    switch AVCaptureDevice.authorizationStatus(for: .video) {
    case .authorized:      return true
    case .notDetermined:   return await AVCaptureDevice.requestAccess(for: .video)
    case .denied, .restricted: return false   // no reintentes: el sistema ya no pregunta
    @unknown default:      return false
    }
}
