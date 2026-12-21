enum Palo: CaseIterable { case picas, corazones, diamantes, treboles }

enum Carta: CaseIterable {
    case numero(Int, Palo)
    case figura(String, Palo)

    static var allCases: [Carta] {
        Palo.allCases.flatMap { palo in
            (2...10).map { Carta.numero($0, palo) }
            + ["J", "Q", "K", "A"].map { Carta.figura($0, palo) }
        }
    }
}
