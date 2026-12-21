@available(iOS 17, macOS 14, *)
public func buscarConIndiceNuevo(_ texto: String) -> [Resultado]

@available(*, deprecated, message: "Usa buscar con limite explicito")
public func buscarTodo(_ texto: String) -> [Resultado]

@available(*, deprecated, renamed: "buscar(_:limite:)")
public func busqueda(_ texto: String, max: Int) -> [Resultado]

@available(*, unavailable, message: "Eliminado en 3.0. Usa Indice.buscar")
public func buscarLegado(_ texto: String) -> [Resultado]
