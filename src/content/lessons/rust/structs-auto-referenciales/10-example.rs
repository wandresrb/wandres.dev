// Aproximacion de lo que el compilador genera:
struct FuturoSaludar {
    dato: String,          // el buffer, dueño
    vista: *const u8,      // apunta DENTRO de self.dato: auto-referencia
    // ...estado de en que punto del await estamos
}
