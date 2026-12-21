struct Correo {
    let valor: String
    init?(_ crudo: String) {
        let limpio = crudo.trimmingCharacters(in: .whitespaces).lowercased()
        guard limpio.contains("@"), !limpio.hasPrefix("@") else { return nil }
        self.valor = limpio
    }
}
