@objc protocol SesionDelegado: AnyObject {
    func sesion(_ s: Sesion, recibio datos: Data)
    @objc optional func sesionTermino(_ s: Sesion)   // no obliga a implementarlo
}
