import ImageIO
import UIKit

func reducir(datos: Data, lado: CGFloat, escala: CGFloat) -> UIImage? {
    // No cachear la imagen completa al abrir la fuente.
    let opcionesFuente = [kCGImageSourceShouldCache: false] as CFDictionary
    guard let fuente = CGImageSourceCreateWithData(datos as CFData, opcionesFuente) else {
        return nil
    }

    let maxPixeles = Int(lado * escala)
    let opciones = [
        kCGImageSourceCreateThumbnailFromImageAlways: true,   // ignora la miniatura embebida si es peor
        kCGImageSourceCreateThumbnailWithTransform: true,     // respeta la orientacion EXIF
        kCGImageSourceShouldCacheImmediately: true,           // decodifica aqui, no en el hilo principal
        kCGImageSourceThumbnailMaxPixelSize: maxPixeles
    ] as CFDictionary

    guard let cg = CGImageSourceCreateThumbnailAtIndex(fuente, 0, opciones) else { return nil }
    return UIImage(cgImage: cg, scale: escala, orientation: .up)
}
