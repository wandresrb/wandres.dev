struct Caja<T> { let contenido: [T] }

extension Caja: Equatable where T: Equatable { }
