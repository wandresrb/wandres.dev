struct Registro {
    id: u64,        // Send + Sync
    nombre: String, // Send + Sync
} // Registro es Send + Sync: se deduce, no se declara
