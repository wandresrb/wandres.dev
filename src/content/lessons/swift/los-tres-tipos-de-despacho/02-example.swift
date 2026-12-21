struct Punto { func norma() -> Double { 0 } }        // estatico

class Base { func f() {} }                            // tabla virtual
final class Hoja: Base { override func f() {} }       // f sigue en la tabla de Base

protocol P { func g() }
func usar(_ p: any P) { p.g() }                       // tabla de testigos

class Modelo: NSObject {
    @objc dynamic var titulo: String = ""             // objc_msgSend, permite KVO
}
