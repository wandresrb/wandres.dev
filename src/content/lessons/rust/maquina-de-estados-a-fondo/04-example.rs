// Aproximacion conceptual de lo que fabrica el compilador:
enum SaludarSM {
    Inicio { id: u64 },
    TrasLeer { fut1: LeerNombreFut },
    TrasComponer { fut2: ComponerFut, nombre: String },
    Terminado,
}
