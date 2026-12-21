// Aproximacion de lo que el compilador genera para `saludar`:
enum FuturoSaludar {
    Inicio,                     // aun no se ha ejecutado nada
    TrasEsperar {               // suspendido en el punto await
        dato: String,           // el buffer, dueño
        vista: *const u8,       // apunta DENTRO de self.dato: auto-referencia
    },
    Terminado,                  // ya produjo su Output
}
