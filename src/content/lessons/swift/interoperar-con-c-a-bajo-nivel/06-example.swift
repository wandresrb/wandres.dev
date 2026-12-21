@RegisterBlock
struct GPIO {
    @RegisterBlock(offset: 0x00) var control: Register<Control>
    @Register(bitWidth: 32)
    struct Control {
        @ReadWrite(bits: 0..<1, as: Bool.self) var habilitado: HABILITADO
        @ReadWrite(bits: 4..<7) var modo: MODO
    }
}

let gpio = GPIO(unsafeAddress: 0x4001_4000)
gpio.control.modify { r in
    r.habilitado = true
    r.modo = 0b010
}
