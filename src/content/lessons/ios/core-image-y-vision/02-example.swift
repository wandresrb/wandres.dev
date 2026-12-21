import CoreImage
import CoreImage.CIFilterBuiltins

// Caro de construir: uno para toda la app, nunca uno por operacion.
let contexto = CIContext(options: [.cacheIntermediates: false])

func revelar(_ cg: CGImage) -> CGImage? {
    let entrada = CIImage(cgImage: cg)

    let exposicion = CIFilter.exposureAdjust()
    exposicion.inputImage = entrada
    exposicion.ev = 0.4

    let color = CIFilter.vibrance()
    color.inputImage = exposicion.outputImage
    color.amount = 0.6

    let vineta = CIFilter.vignette()
    vineta.inputImage = color.outputImage
    vineta.intensity = 0.8
    vineta.radius = 1.5

    guard let receta = vineta.outputImage else { return nil }
    return contexto.createCGImage(receta, from: receta.extent)   // aqui se paga TODO
}
