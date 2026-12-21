import Vision

func textos(en cg: CGImage) throws -> [String] {
    let peticion = VNRecognizeTextRequest()
    peticion.recognitionLevel = .accurate          // .fast para vídeo en vivo
    peticion.recognitionLanguages = ["es-ES", "en-US"]
    peticion.usesLanguageCorrection = true

    let manejador = VNImageRequestHandler(cgImage: cg, orientation: .up)
    try manejador.perform([peticion])              // sincrono y bloqueante

    return (peticion.results ?? []).compactMap { $0.topCandidates(1).first?.string }
}
