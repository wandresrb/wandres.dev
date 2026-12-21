enum Estado {
    Detenido,
    Sonando { segundo: u32 },
    Pausado { segundo: u32 },
    Cargando { segundo: u32 },
}
