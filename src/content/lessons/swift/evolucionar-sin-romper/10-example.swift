// Version 2.3: convive el sustituto
public func buscar(_ t: String, limite: Int = .max) -> [Resultado]

// Version 2.4: deprecacion con destino y fecha
@available(*, deprecated, renamed: "buscar(_:limite:)",
           message: "Se eliminara en 3.0")
public func busqueda(_ t: String, max: Int) -> [Resultado]

// Version 3.0: lapida util en lugar de silencio
@available(*, unavailable, renamed: "buscar(_:limite:)")
public func busqueda(_ t: String, max: Int) -> [Resultado] { fatalError() }
