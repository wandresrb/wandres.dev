protocol DescargaDelegado: AnyObject { func termino() }

final class Descarga {
    weak var delegado: DescargaDelegado?      // `weak` obligatorio, y por eso `AnyObject`
}
