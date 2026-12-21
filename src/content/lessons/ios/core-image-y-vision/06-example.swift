func aPantalla(_ normalizado: CGRect, en tamano: CGSize) -> CGRect {
    let r = VNImageRectForNormalizedRect(normalizado, Int(tamano.width), Int(tamano.height))
    return CGRect(x: r.minX, y: tamano.height - r.maxY, width: r.width, height: r.height)
}
