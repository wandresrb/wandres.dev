struct Uart: ~Copyable {
    private let base: UInt
    init?(_ indice: Int) {
        guard let b = habilitarUart(indice) else { return nil }
        base = b
    }
    func escribir(_ byte: UInt8) {
        while leer_reg(base + 0x18) & 0x20 != 0 { }
        escribir_reg(base + 0x00, UInt32(byte))
    }
    deinit { deshabilitarUart(base) }
}
