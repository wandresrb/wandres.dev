// Filtra: el reducer acaba conociendo Data, codigos de estado y URLError.
var cargar: @Sendable (URLRequest) async throws -> (Data, URLResponse)

// Frontera limpia: el dominio pide artículos y recibe artículos.
var cargar: @Sendable (_ pagina: Int) async throws -> [Articulo]
