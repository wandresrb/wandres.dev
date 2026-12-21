struct Precio { let importe: Decimal; let divisa: String }   // no cruza

@objc final class PrecioObjC: NSObject {
    @objc let importe: NSDecimalNumber
    @objc let divisa: NSString
    init(_ p: Precio) { ... }
}
