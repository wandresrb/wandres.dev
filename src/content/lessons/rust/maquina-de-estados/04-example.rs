// Aproximacion conceptual de lo que fabrica el compilador:
enum SaludarSM {
    Inicio { id: u64 },
    EsperandoNombre { fut: LeerNombreFut },
    EsperandoSaludo { fut: ComponerFut, nombre: String },
    Terminado,
}
