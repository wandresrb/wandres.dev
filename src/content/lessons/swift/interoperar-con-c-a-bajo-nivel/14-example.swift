enum Entrada {}
enum Salida {}

struct Pin<Modo>: ~Copyable { let numero: UInt8 }

extension Pin where Modo == Salida {
    func alternar() { escribir_reg(0x4001_401C, 1 &<< UInt32(numero)) }
}
extension Pin where Modo == Entrada {
    func nivel() -> Bool { leer_reg(0x4001_4010) & (1 &<< UInt32(numero)) != 0 }
}
