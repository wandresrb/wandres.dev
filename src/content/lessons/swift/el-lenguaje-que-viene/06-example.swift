struct Paquete: ~Copyable {          // no se puede duplicar por accidente
    private var cabecera: InlineArray<16, UInt8>
    consuming func enviar() { /* consume el paquete: no queda copia viva */ }
    borrowing func checksum() -> UInt32 { /* solo lee, no retiene */ 0 }
}
