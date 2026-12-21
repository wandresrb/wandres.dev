let decodificador = JSONDecoder()
decodificador.dateDecodingStrategy = .iso8601        // 2026-07-31T10:15:00Z
// o bien: .secondsSince1970 / .millisecondsSince1970
