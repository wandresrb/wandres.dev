struct Usuario { let planID: String? }

func plan(de usuario: Usuario?) -> Plan? {
    usuario
        .flatMap { $0.planID }        // Usuario? a String?
        .flatMap { catalogo[$0] }     // String? a Plan?
}
