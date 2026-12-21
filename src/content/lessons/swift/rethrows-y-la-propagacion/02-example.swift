// Opción A: no lanza. Rechaza las clausuras que fallan.
func aplicar<T>(_ f: () -> T) -> T { f() }

// Opción B: lanza siempre. Obliga a `try` incluso con clausuras inofensivas.
func aplicar<T>(_ f: () throws -> T) throws -> T { try f() }
