struct Autoref {
    dato: [u8; 4],
    puntero: *const u8,   // se pretende que apunte a self.dato
}
