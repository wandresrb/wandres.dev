struct Escalares { var x, y, z: Double }      // copiar: mover 24 bytes

struct Referencias {                          // copiar: tres retain atomicos
    var capa: CALayer
    var fuente: NSObject
    var delegado: AnyObject
}
