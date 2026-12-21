// Cambia el cuerpo: los dependientes NO se recompilan
func normalizar(_ texto: String) -> String {
  texto.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
}

// Cambia la firma pública: TODOS los dependientes se recompilan
public func normalizar(_ texto: String, agresivo: Bool) -> String { ... }
