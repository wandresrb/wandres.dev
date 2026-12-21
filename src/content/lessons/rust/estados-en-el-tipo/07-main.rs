enum Estado {
    Detenido,
    Sonando { segundo: u32 },
    Pausado { segundo: u32 },
}

struct Reproductor {
    cancion: String,
    estado: Estado,
}
